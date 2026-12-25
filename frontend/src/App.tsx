import { BrowserRouter } from 'react-router-dom';
import { LanguageProvider } from '@/components/LanguageProvider';
import { SiteContentProvider } from '@/components/SiteContentProvider';
import HospitalChatWidget from '@/components/HospitalChatWidget';
import { AppRoutes } from '@/routes';

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <SiteContentProvider>
          <AppRoutes />
          <HospitalChatWidget />
        </SiteContentProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
