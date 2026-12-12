export interface SmsResult {
  status: "sent" | "failed" | "not_configured";
  recipient: string;
  message: string;
  provider: "bulksmsbd";
  responseCode?: string;
  detail: string;
  sentAt?: string;
}

export interface AppointmentSmsPayload {
  bookingCode: string;
  patientName: string;
  patientPhone: string;
  doctorName: string;
  department: string;
  appointmentDate: string;
  timeSlot: string;
  doctorPhone?: string;
  chamberTime?: string;
}

/**
 * Normalizes Bangladeshi mobile numbers to BulkSMSBD format: 8801XXXXXXXXX
 * Accepts formats like 01895-613801, +880 1895 613801, 8801895613801, 1895613801.
 */
export function normalizeBDPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("880") && digits.length === 13) {
    return digits;
  }
  if (digits.startsWith("01") && digits.length === 11) {
    return `88${digits}`;
  }
  if (digits.startsWith("1") && digits.length === 10) {
    return `880${digits}`;
  }
  return digits;
}

export function buildAppointmentSmsMessage(
  payload: AppointmentSmsPayload
): string {
  const hotline = payload.doctorPhone || "01895-613801";
  const lines = [
    "Trust One Hospital (Pvt.), Maijdee",
    `Booking Confirmed! Code: ${payload.bookingCode}`,
    `Patient: ${payload.patientName}`,
    `Doctor: ${payload.doctorName}`,
    `Dept: ${payload.department}`,
    `Date: ${payload.appointmentDate}`,
    `Time: ${payload.timeSlot}`,
    `Hotline: ${hotline}`,
  ];
  return lines.join("\n");
}

function interpretBulkSmsBdResponse(
  raw: string,
  httpOk = true
): {
  ok: boolean;
  code: string;
  detail: string;
} {
  const trimmed = raw.trim();
  let code = trimmed;
  let errorMessage = "";

  try {
    const parsed = JSON.parse(trimmed) as {
      response_code?: number | string;
      status_code?: number | string;
      code?: number | string;
      status?: boolean | number | string;
      success?: boolean;
      success_message?: string;
      error_message?: string;
      message?: string;
      errors?: Record<string, string[] | string>;
    };

    const rawCode =
      parsed.response_code ?? parsed.status_code ?? parsed.code;
    if (rawCode !== undefined) {
      code = String(rawCode);
    }

    if (parsed.errors && typeof parsed.errors === "object") {
      const flatErrors = Object.entries(parsed.errors)
        .map(([field, msgs]) =>
          `${field}: ${Array.isArray(msgs) ? msgs.join(", ") : String(msgs)}`
        )
        .join("; ");
      return {
        ok: false,
        code: rawCode !== undefined ? String(rawCode) : "validation_error",
        detail: flatErrors || parsed.message || `SMS API error: ${trimmed}`,
      };
    }

    if (parsed.error_message) {
      errorMessage = parsed.error_message;
    } else if (parsed.success_message) {
      errorMessage = parsed.success_message;
    } else if (parsed.message) {
      errorMessage = parsed.message;
    }

    const statusStr =
      typeof parsed.status === "string" ? parsed.status.toLowerCase() : "";
    const explicitFail =
      parsed.success === false ||
      parsed.status === false ||
      statusStr === "error" ||
      statusStr === "failed" ||
      statusStr === "fail" ||
      Boolean(parsed.error_message);

    const explicitSuccess =
      !explicitFail &&
      (code === "202" ||
        code === "200" ||
        parsed.success === true ||
        parsed.status === true ||
        parsed.status === 200 ||
        statusStr === "success" ||
        statusStr === "ok" ||
        statusStr === "sent" ||
        Boolean(parsed.success_message));

    if (explicitSuccess) {
      return {
        ok: true,
        code: rawCode !== undefined ? String(rawCode) : "200",
        detail: errorMessage || "SMS submitted successfully via BulkSMSBD.",
      };
    }

    if (explicitFail) {
      return {
        ok: false,
        code: rawCode !== undefined ? String(rawCode) : "failed",
        detail: errorMessage || `BulkSMSBD response: ${trimmed}`,
      };
    }
  } catch {
    // Plain-text response code from BulkSMSBD
  }

  if (code === "202" || (httpOk && trimmed.includes("202"))) {
    return {
      ok: true,
      code: "202",
      detail: errorMessage || "SMS submitted successfully via BulkSMSBD.",
    };
  }

  const codeMap: Record<string, string> = {
    "1001": "Invalid recipient phone number",
    "1002": "Sender ID not correct or disabled",
    "1003": "Missing required SMS parameters",
    "1005": "Internal BulkSMSBD error",
    "1006": "Balance validity not available",
    "1007": "Insufficient BulkSMSBD balance",
    "1011": "User ID not found",
    "1012": "Masking SMS must be sent in Bengali",
    "1013": "Sender ID has not found gateway by API key",
    "1014": "Sender type name not found using this sender by API key",
    "1015": "Sender ID has not found any valid gateway",
    "1016": "Sender type name active price info not found",
    "1017": "Sender type name price info not found",
    "1018": "Owner account is disabled",
    "1019": "Sender type name price is disabled",
    "1020": "Parent account not found",
    "1021": "Parent active price not found",
    "1031": "Account not verified",
    "1032": "IP not whitelisted on BulkSMSBD",
  };

  return {
    ok: false,
    code,
    detail: errorMessage || codeMap[code] || `BulkSMSBD response: ${trimmed}`,
  };
}

export async function sendBulkSmsBd(
  rawPhone: string,
  message: string
): Promise<SmsResult> {
  const recipient = normalizeBDPhone(rawPhone);
  const apiKey = process.env.BULKSMSBD_API_KEY?.trim();
  const senderId = process.env.BULKSMSBD_SENDER_ID?.trim();
  const apiUrl =
    process.env.BULKSMSBD_API_URL?.trim() || "https://bulksmsbd.net/api/smsapi";

  if (!apiKey || !senderId) {
    return {
      status: "not_configured",
      recipient: recipient || rawPhone,
      message,
      provider: "bulksmsbd",
      detail:
        "Add BULKSMSBD_API_KEY and BULKSMSBD_SENDER_ID in .env.local to enable live SMS delivery.",
    };
  }

  if (!recipient || recipient.length < 11) {
    return {
      status: "failed",
      recipient: rawPhone,
      message,
      provider: "bulksmsbd",
      responseCode: "1001",
      detail: "Invalid Bangladesh phone number format.",
    };
  }

  try {
    const isIsmsEndpoint =
      apiUrl.includes("isms.bulksmsbd.info") || apiUrl.includes("/api/sendsms");

    const params: Record<string, string> = isIsmsEndpoint
      ? {
          api_key: apiKey,
          senderid: senderId,
          sender_id: senderId,
          phone: recipient,
          number: recipient,
          type: "text",
          message,
        }
      : {
          api_key: apiKey,
          type: "text",
          number: recipient,
          phone: recipient,
          senderid: senderId,
          message,
        };

    const form = new URLSearchParams(params);

    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: form.toString(),
      cache: "no-store",
    });

    const text = await res.text();
    const interpreted = interpretBulkSmsBdResponse(text, res.ok);

    return {
      status: interpreted.ok ? "sent" : "failed",
      recipient,
      message,
      provider: "bulksmsbd",
      responseCode: interpreted.code,
      detail: interpreted.detail,
      sentAt: interpreted.ok ? new Date().toISOString() : undefined,
    };
  } catch (error) {
    return {
      status: "failed",
      recipient,
      message,
      provider: "bulksmsbd",
      detail:
        error instanceof Error
          ? error.message
          : "Network error while contacting BulkSMSBD.",
    };
  }
}

export async function sendAppointmentBookingSms(
  payload: AppointmentSmsPayload
): Promise<SmsResult> {
  const message = buildAppointmentSmsMessage(payload);
  const patientSms = await sendBulkSmsBd(payload.patientPhone, message);

  const adminPhone = process.env.SMS_ADMIN_PHONE?.trim();
  if (
    adminPhone &&
    patientSms.status !== "not_configured" &&
    normalizeBDPhone(adminPhone) !== normalizeBDPhone(payload.patientPhone)
  ) {
    const adminMsg = `New Booking ${payload.bookingCode}\nPatient: ${payload.patientName} (${payload.patientPhone})\nDoctor: ${payload.doctorName}\nDate: ${payload.appointmentDate} at ${payload.timeSlot}`;
    await sendBulkSmsBd(adminPhone, adminMsg).catch(() => { });
  }

  return patientSms;
}
