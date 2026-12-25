import { useEffect } from 'react';
import TermsPageClient from '@/components/TermsPageClient';

export default function TermsPage() {
  useEffect(() => {
    document.title = 'Terms & Conditions — Trust One Hospital (Pvt.)';
  }, []);

  return <TermsPageClient />;
}
