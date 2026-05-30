import { useEffect, useState } from 'react';
import { Toaster } from 'sonner';

const isMobileViewport = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches;

export const AppToaster = () => {
  const [isMobile, setIsMobile] = useState(isMobileViewport);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const media = window.matchMedia('(max-width: 768px)');
    const onChange = () => setIsMobile(media.matches);

    onChange();
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return (
    <Toaster
      position={isMobile ? 'top-center' : 'top-right'}
      richColors
      closeButton
      visibleToasts={4}
      toastOptions={{
        className: 'text-sm',
      }}
    />
  );
};
