import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './i18n';
import { CustomAppProvider } from './context/CustomAppContext.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CustomAppProvider>
      <App />
    </CustomAppProvider>
  </StrictMode>,
);
