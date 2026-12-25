import { Router, Request, Response } from 'express';
import { connectDB } from '../../config/database.config';
import Appointment from './appointment.model';
import { getSessionUser } from '../../middlewares/auth';
import { sendAppointmentBookingSms, type SmsResult } from '../../utils/sms';
import { getDoctorById, getDoctors } from '../Doctor/doctor.service';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    await connectDB();
    const status = req.query.status as string | undefined;
    const filter: Record<string, unknown> = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    const appointments = await Appointment.find(filter)
      .sort({ createdAt: -1 })
      .lean();
    res.json({ ok: true, appointments });
  } catch (error) {
    res.status(500).json({
      error:
        error instanceof Error ? error.message : 'Failed to fetch appointments',
    });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const body = req.body || {};

    const required = [
      'patientName',
      'patientEmail',
      'patientPhone',
      'doctorName',
      'department',
      'appointmentDate',
      'timeSlot',
    ];
    for (const field of required) {
      if (!body[field]) {
        res.status(400).json({ error: `Missing required field: ${field}` });
        return;
      }
    }

    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    const bookingCode = `TOH-${new Date().getFullYear()}-${randomDigits}`;

    const appointment = await Appointment.create({
      bookingCode,
      patientName: body.patientName,
      patientEmail: body.patientEmail,
      patientPhone: body.patientPhone,
      doctorId: body.doctorId || '',
      doctorName: body.doctorName,
      department: body.department,
      appointmentDate: body.appointmentDate,
      timeSlot: body.timeSlot,
      notes: body.notes || '',
      status: 'pending',
      smsStatus: 'not_configured',
      smsDetail:
        'Pending admin confirmation — SMS will be sent when marked Confirmed.',
    });

    res.status(201).json({ ok: true, appointment });
  } catch (error) {
    res.status(400).json({
      error:
        error instanceof Error ? error.message : 'Failed to book appointment',
    });
  }
});

router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    await connectDB();
    const nextStatus = String(req.body?.status || '').trim();

    const existing = await Appointment.findById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Appointment not found' });
      return;
    }

    const updatePayload: Record<string, unknown> = { status: nextStatus };
    let sms: SmsResult | undefined;

    if (nextStatus === 'confirmed' && existing.smsStatus !== 'sent') {
      let doctorPhone = '01895-613801';
      let chamberTime = '';
      try {
        const matchedDoctor =
          (existing.doctorId ? await getDoctorById(existing.doctorId) : null) ||
          (await getDoctors()).find((d) => d.name === existing.doctorName) ||
          null;
        if (matchedDoctor) {
          if (matchedDoctor.phone) doctorPhone = matchedDoctor.phone;
          if (matchedDoctor.chamberTime) chamberTime = matchedDoctor.chamberTime;
        }
      } catch {
        // Use default hotline if doctor lookup fails
      }

      sms = await sendAppointmentBookingSms({
        bookingCode: existing.bookingCode,
        patientName: existing.patientName,
        patientPhone: existing.patientPhone,
        doctorName: existing.doctorName,
        department: existing.department,
        appointmentDate: existing.appointmentDate,
        timeSlot: existing.timeSlot,
        doctorPhone,
        chamberTime,
      });

      updatePayload.smsStatus = sms.status;
      updatePayload.smsMessage = sms.message;
      updatePayload.smsDetail = sms.detail;
      if (sms.sentAt) {
        updatePayload.smsSentAt = new Date(sms.sentAt);
      }
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    );

    res.json({ ok: true, appointment, sms });
  } catch (error) {
    res.status(400).json({
      error:
        error instanceof Error ? error.message : 'Failed to update appointment',
    });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    await connectDB();
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Appointment not found' });
      return;
    }
    res.json({ ok: true, deleted: req.params.id });
  } catch (error) {
    res.status(500).json({
      error:
        error instanceof Error ? error.message : 'Failed to delete appointment',
    });
  }
});

export const AppointmentRoutes = router;
