import { Loader2 } from 'lucide-react';
import { BrandMark } from '../BrandLogo';

export const AuthLoadingScreen = () => (
  <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_8%_12%,#f6f9ff_0%,#edf3fb_42%,#e6edf7_100%)] px-5">
    <div className="w-full max-w-md rounded-3xl border border-brand-border bg-white px-6 py-8 text-center shadow-soft">
      <BrandMark className="mx-auto h-14 w-14 shadow-soft" />
      <h2 className="mt-4 text-2xl font-bold text-brand-text">Verificando sua sessão...</h2>
      <p className="mt-2 text-sm text-brand-muted">Aguarde um instante.</p>
      <div className="mt-5 flex justify-center text-brand-navy">
        <Loader2 size={24} className="animate-spin" />
      </div>
    </div>
  </div>
);
