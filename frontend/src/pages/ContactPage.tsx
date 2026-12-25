import { useEffect } from 'react';
import ContactPageClient from '@/components/ContactPageClient';

export default function ContactPage() {
  useEffect(() => {
    document.title = 'Contact — Trust One Hospital (Pvt.)';
  }, []);

  return <ContactPageClient />;
}
