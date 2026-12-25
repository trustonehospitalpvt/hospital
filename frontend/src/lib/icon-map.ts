import {
  Ambulance,
  Award,
  Ban,
  Bot,
  CalendarCheck,
  CameraOff,
  ClipboardCheck,
  Clock,
  CreditCard,
  FileCheck2,
  FileText,
  HeartPulse,
  MessageSquareText,
  Microscope,
  Scale,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  type LucideIcon,
} from 'lucide-react';

export const CMS_ICON_MAP: Record<string, LucideIcon> = {
  Ambulance,
  Award,
  Ban,
  Bot,
  CalendarCheck,
  CameraOff,
  ClipboardCheck,
  Clock,
  CreditCard,
  FileCheck2,
  FileText,
  HeartPulse,
  MessageSquareText,
  Microscope,
  Scale,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
};

export const CMS_ICON_OPTIONS = Object.keys(CMS_ICON_MAP);

export function getCmsIcon(name?: string, fallback: LucideIcon = Stethoscope): LucideIcon {
  if (!name) return fallback;
  return CMS_ICON_MAP[name] || fallback;
}
