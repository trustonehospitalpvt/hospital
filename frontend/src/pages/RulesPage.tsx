import { useEffect } from 'react';
import RulesPageClient from '@/components/RulesPageClient';

export default function RulesPage() {
  useEffect(() => {
    document.title = 'Rules & Regulations — Trust One Hospital (Pvt.)';
  }, []);

  return <RulesPageClient />;
}
