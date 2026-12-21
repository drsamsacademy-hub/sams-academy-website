import { Analytics } from '@vercel/analytics/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { ClerkProvider } from '@clerk/react';
import { AccessifyWidget } from '@glitchlab/accessify/react';
import AnnouncementPopup from './pages/AnnouncementPopup';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Clerk Publishable Key");
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider publishableKey={PUBLISHABLE_KEY} afterSignOutUrl="/">
    
      <App />
      <AnnouncementPopup />
      <AccessifyWidget 
        position="bottom-right" 
        size="M" 
        colorScheme="light" 
        lang="en" 
      />
      <Analytics />
    </ClerkProvider>
  </StrictMode>,
);