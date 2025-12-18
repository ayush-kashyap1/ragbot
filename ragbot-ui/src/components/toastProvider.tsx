import { Toaster } from 'react-hot-toast';

export const ToastProvider = () => {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        style: {
          background: '#1e293b',
          color: '#f1f5f9',
          borderRadius: '0.375rem',
          padding: '0.75rem 1rem',
          fontSize: '0.875rem',
          fontFamily: 'Inter, system-ui, sans-serif',
        },
        success: {
          iconTheme: { primary: '#16a34a', secondary: '#1e293b' },
          duration: 3000,
        },
        error: {
          iconTheme: { primary: '#dc2626', secondary: '#1e293b' },
          duration: 5000,
        },
        loading: {
          duration: Infinity,
        },
      }}
    />
  );
};