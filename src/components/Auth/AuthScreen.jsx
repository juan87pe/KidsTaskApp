import React, { useState } from 'react';
import { ShieldCheck, Sparkles, AlertCircle, Smartphone, Loader2 } from 'lucide-react';
import { GlassCard } from '../Common/GlassCard';
import { ChunkyButton } from '../Common/ChunkyButton';

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

export const AuthScreen = ({
  isFirebaseConfigured,
  onSignInWithGoogle,
  onUseLocalMode,
  authError,
  isSigningIn,
  pendingInviteCode
}) => {
  const [localError, setLocalError] = useState('');

  const handleGoogleClick = async () => {
    setLocalError('');
    const res = await onSignInWithGoogle?.();
    if (res && !res.ok && res.error) {
      setLocalError(res.error);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-4 sm:p-6 select-none">
      <div className="w-full max-w-md mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF6E5] border border-[#FDE68A] text-[#92400E] text-xs font-bold shadow-sm">
            <Sparkles size={14} className="text-[#F59E0B]" />
            <span>Gestor Familiar de Hábitos y Tareas</span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#1E3A5F] tracking-tight">
            KidsTaskApp 🚀
          </h1>
          <p className="text-sm font-semibold text-slate-500">
            Organiza las tareas del hogar y sincroniza tu familia en todos tus dispositivos
          </p>
        </div>

        <GlassCard className="p-6 border-2 border-slate-200 space-y-4">
          <div className="flex items-start gap-3 bg-blue-50/70 border border-blue-200 rounded-squircle-md p-3.5 text-xs text-[#1E3A5F]">
            <ShieldCheck size={20} className="text-[#4A90E2] shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold">Acceso seguro para padres</p>
              <p className="text-slate-600 font-medium mt-0.5">
                Inicia sesión con Google para respaldar y usar tu hogar en varios dispositivos. Dentro de la app, el panel de padres se protege con tu PIN de 4 dígitos.
              </p>
            </div>
          </div>

          {pendingInviteCode && (
            <div className="p-3 rounded-squircle-sm bg-emerald-50 border-2 border-emerald-200 text-xs text-emerald-900">
              <p className="font-extrabold">🔗 Invitación familiar detectada ({pendingInviteCode})</p>
              <p className="font-medium mt-0.5">
                Inicia sesión con el correo de Google al que te invitaron para unirte automáticamente a tu familia.
              </p>
            </div>
          )}

          {displayError && (
            <div role="alert" className="flex items-start gap-2 p-3 rounded-squircle-sm bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{displayError}</span>
            </div>
          )}

          {isFirebaseConfigured ? (
            <button
              type="button"
              disabled={isSigningIn}
              onClick={handleGoogleClick}
              className="w-full py-3.5 px-4 rounded-squircle-md bg-white hover:bg-slate-50 border-2 border-slate-300 border-b-4 text-[#1E3A5F] font-extrabold text-sm flex items-center justify-center gap-3 active:translate-y-0.5 active:border-b-2 transition disabled:opacity-60"
            >
              {isSigningIn ? <Loader2 size={18} className="animate-spin text-[#4A90E2]" /> : <GoogleIcon />}
              <span>{isSigningIn ? 'Conectando con Google...' : 'Continuar con Google'}</span>
            </button>
          ) : (
            <div className="p-3.5 rounded-squircle-sm bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <p className="font-extrabold">Sincronización en la nube pendiente de configurar</p>
              <p className="font-medium">
                Agrega tus claves de Firebase en <code className="bg-amber-100 px-1 rounded">.env.local</code> (o en Vercel) para activar el inicio de sesión con Google y la sincronización multidispositivo.
              </p>
            </div>
          )}

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200" />
            <span className="shrink mx-3 text-[11px] font-bold text-slate-400 uppercase">o</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <ChunkyButton
            variant="sky"
            size="md"
            type="button"
            onClick={onUseLocalMode}
            className="w-full justify-center text-sm font-extrabold"
          >
            <Smartphone size={18} />
            <span>Usar en este dispositivo (Modo Local)</span>
          </ChunkyButton>
        </GlassCard>

        <p className="text-center text-[11px] font-semibold text-slate-400">
          Las tareas y plantillas iniciarán vacías para que las personalices a tu hogar.
        </p>
      </div>
    </div>
  );
};
