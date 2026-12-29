import React, { useState } from 'react';
import { Home, Lock, Users, CheckCircle2, ArrowRight, ArrowLeft, AlertCircle, Link2 } from 'lucide-react';
import { GlassCard } from '../Common/GlassCard';
import { ChunkyButton } from '../Common/ChunkyButton';

const AVATAR_OPTIONS = ['🦁', '🦄', '🐼', '🦊', '🚀', '⭐', '🐯', '🐬', '🦖', '⚽'];
const TUTOR_AVATARS = ['👨', '👩', '🧑', '👵', '👴'];
const COLOR_OPTIONS = [
  { label: 'Ámbar', hex: '#F59E0B', bg: '#FEF3C7', border: '#FDE68A' },
  { label: 'Rosa', hex: '#EC4899', bg: '#FCE7F3', border: '#FBCFE8' },
  { label: 'Azul', hex: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE' },
  { label: 'Verde', hex: '#10B981', bg: '#ECFDF5', border: '#A7F3D0' },
  { label: 'Morado', hex: '#8B5CF6', bg: '#F5F3FF', border: '#DDD6FE' }
];

export const FamilyOnboarding = ({
  authUser,
  onComplete,
  onAcceptInvite,
  pendingInviteCode = '',
  onCancelSignOut
}) => {
  const [mode, setMode] = useState(pendingInviteCode && authUser ? 'join' : 'create');
  const [inviteCodeInput, setInviteCodeInput] = useState(pendingInviteCode || '');
  const [step, setStep] = useState(1);
  const [familyName, setFamilyName] = useState('');
  const [tutorName, setTutorName] = useState(authUser?.displayName || '');
  const [tutorAvatar, setTutorAvatar] = useState('👨');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [addFirstChild, setAddFirstChild] = useState(true);
  const [childName, setChildName] = useState('');
  const [childAvatar, setChildAvatar] = useState('🦁');
  const [childColor, setChildColor] = useState('#F59E0B');
  const [childInitialPoints, setChildInitialPoints] = useState('0');
  const [pointsRule, setPointsRule] = useState('continuous');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!familyName.trim()) {
        setError('Escribe el nombre de tu familia.');
        return;
      }
      if (!tutorName.trim()) {
        setError('Escribe tu nombre como padre, madre o tutor.');
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!/^\d{4}$/.test(pin)) {
        setError('El PIN debe tener exactamente 4 dígitos numéricos.');
        return;
      }
      if (pin !== confirmPin) {
        setError('Los dos PIN no coinciden. Verifica ambos campos.');
        return;
      }
      setStep(3);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (addFirstChild && !childName.trim()) {
      setError('Ingresa el nombre del niño/a o desmarca la opción para agregarlo después.');
      return;
    }
    const selectedColor = COLOR_OPTIONS.find(c => c.hex === childColor) || COLOR_OPTIONS[0];
    setIsSubmitting(true);
    try {
      const res = await onComplete({
        familyName: familyName.trim(),
        tutorName: tutorName.trim(),
        tutorAvatar,
        tutorEmail: authUser?.email || '',
        pin,
        pointsRule,
        firstChild: addFirstChild && childName.trim()
          ? {
              name: childName.trim(),
              avatar: childAvatar,
              colorTheme: selectedColor.hex,
              bgColor: selectedColor.bg,
              borderColor: selectedColor.border,
              currentPoints: Math.max(0, Number(childInitialPoints) || 0)
            }
          : null
      });
      if (res && !res.ok && res.error) {
        setError(res.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAcceptInviteSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const code = inviteCodeInput.trim().toUpperCase();
    if (!code) {
      setError('Ingresa el código de invitación que te compartieron.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await onAcceptInvite?.(code);
      if (res && !res.ok && res.error) {
        setError(res.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-4 sm:p-6 select-none">
      <div className="w-full max-w-md mx-auto space-y-5">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E3A5F]">
            {mode === 'join' ? 'Únete a tu Familia 🔗' : 'Configura tu Hogar ✨'}
          </h1>
          <p className="text-xs font-semibold text-slate-500">
            {authUser?.email
              ? `Sesión iniciada como ${authUser.email}`
              : 'Paso inicial — las tareas y plantillas iniciarán vacías'}
          </p>
        </div>

        {authUser && (
          <div className="grid grid-cols-2 gap-2 p-1 bg-white rounded-squircle-md border-2 border-slate-200">
            <button
              type="button"
              onClick={() => { setError(''); setMode('create'); }}
              className={`py-2 px-3 rounded-squircle-sm text-xs font-extrabold transition ${
                mode === 'create' ? 'bg-[#1E3A5F] text-white' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              Crear nuevo hogar
            </button>
            <button
              type="button"
              onClick={() => { setError(''); setMode('join'); }}
              className={`py-2 px-3 rounded-squircle-sm text-xs font-extrabold transition ${
                mode === 'join' ? 'bg-[#1E3A5F] text-white' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              Tengo una invitación
            </button>
          </div>
        )}

        {mode === 'join' && authUser ? (
          <GlassCard className="p-6 border-2 border-slate-200">
            <form onSubmit={handleAcceptInviteSubmit} className="space-y-4">
              <div className="flex items-center gap-2 text-[#1E3A5F] pb-2 border-b border-slate-100">
                <Link2 size={20} className="text-[#4A90E2]" />
                <h2 className="font-extrabold text-base">Unirme a una familia existente</h2>
              </div>
              <p className="text-xs font-medium text-slate-600">
                Ingresa el código que te envió el administrador del hogar. Tu correo de Google (<strong>{authUser.email}</strong>) debe coincidir con el correo invitado.
              </p>

              <div>
                <label htmlFor="join-invite-code" className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
                  Código de invitación
                </label>
                <input
                  id="join-invite-code"
                  type="text"
                  value={inviteCodeInput}
                  onChange={(e) => setInviteCodeInput(e.target.value.toUpperCase())}
                  placeholder="Ej. KIDS-ABC123"
                  className="w-full p-3 text-center font-mono tracking-wider font-black text-lg rounded-squircle-sm bg-white border-2 border-slate-300 text-[#1E3A5F] focus:border-[#4A90E2] focus:outline-none"
                />
              </div>

              {error && (
                <div role="alert" className="flex items-start gap-2 p-2.5 rounded-squircle-sm bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={onCancelSignOut}
                  className="px-3 py-2 rounded-squircle-sm text-xs font-bold text-slate-400 hover:text-slate-600"
                >
                  Cambiar cuenta
                </button>
                <ChunkyButton
                  variant="mint"
                  size="sm"
                  type="submit"
                  disabled={isSubmitting}
                  className="text-xs font-extrabold"
                >
                  <CheckCircle2 size={15} />
                  <span>{isSubmitting ? 'Verificando...' : 'Unirme al Hogar'}</span>
                </ChunkyButton>
              </div>
            </form>
          </GlassCard>
        ) : (
        <>
        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3].map(s => (
            <div
              key={s}
              className={`h-2.5 rounded-full transition-all ${
                s === step ? 'w-10 bg-[#1E3A5F]' : s < step ? 'w-6 bg-emerald-400' : 'w-6 bg-slate-200'
              }`}
            />
          ))}
        </div>

        <GlassCard className="p-6 border-2 border-slate-200">
          <form onSubmit={handleSubmit} className="space-y-4">
            {step === 1 && (
              <>
                <div className="flex items-center gap-2 text-[#1E3A5F] pb-2 border-b border-slate-100">
                  <Home size={20} className="text-[#4A90E2]" />
                  <h2 className="font-extrabold text-base">1. Datos de la Familia</h2>
                </div>

                <div>
                  <label htmlFor="onb-family-name" className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
                    Nombre de la familia
                  </label>
                  <input
                    id="onb-family-name"
                    type="text"
                    value={familyName}
                    onChange={(e) => setFamilyName(e.target.value)}
                    placeholder="Ej. Familia Pérez"
                    className="w-full p-2.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-sm font-bold text-[#1E3A5F] focus:border-[#4A90E2] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="onb-tutor-name" className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
                    Tu nombre (Padre / Madre / Tutor)
                  </label>
                  <input
                    id="onb-tutor-name"
                    type="text"
                    value={tutorName}
                    onChange={(e) => setTutorName(e.target.value)}
                    placeholder="Ej. Mamá (Ana)"
                    className="w-full p-2.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-sm font-bold text-[#1E3A5F] focus:border-[#4A90E2] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-extrabold text-[#1E3A5F] mb-1.5 uppercase">
                    Tu avatar
                  </span>
                  <div className="flex gap-2">
                    {TUTOR_AVATARS.map(av => (
                      <button
                        key={av}
                        type="button"
                        onClick={() => setTutorAvatar(av)}
                        className={`w-11 h-11 rounded-full text-2xl flex items-center justify-center border-2 transition ${
                          tutorAvatar === av ? 'border-[#1E3A5F] bg-sky-100 scale-110' : 'border-slate-200 bg-white'
                        }`}
                      >
                        {av}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="flex items-center gap-2 text-[#1E3A5F] pb-2 border-b border-slate-100">
                  <Lock size={20} className="text-amber-500" />
                  <h2 className="font-extrabold text-base">2. Crea tu PIN de Padres</h2>
                </div>
                <p className="text-xs font-medium text-slate-600">
                  Este PIN de 4 dígitos protege el Panel de Padres para que los niños no puedan aprobar sus propias tareas ni cambiar puntos.
                </p>

                <div>
                  <label htmlFor="onb-pin" className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
                    PIN de 4 dígitos
                  </label>
                  <input
                    id="onb-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="w-full p-3 text-center tracking-[0.6em] font-extrabold text-2xl rounded-squircle-sm bg-white border-2 border-slate-300 text-[#1E3A5F] focus:border-[#1E3A5F] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="onb-pin-confirm" className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
                    Confirma tu PIN
                  </label>
                  <input
                    id="onb-pin-confirm"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="w-full p-3 text-center tracking-[0.6em] font-extrabold text-2xl rounded-squircle-sm bg-white border-2 border-slate-300 text-[#1E3A5F] focus:border-[#1E3A5F] focus:outline-none"
                  />
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="flex items-center gap-2 text-[#1E3A5F] pb-2 border-b border-slate-100">
                  <Users size={20} className="text-emerald-500" />
                  <h2 className="font-extrabold text-base">3. Primer Hijo y Regla de Puntos</h2>
                </div>

                <label className="flex items-center gap-2.5 p-2.5 rounded-squircle-sm bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addFirstChild}
                    onChange={(e) => setAddFirstChild(e.target.checked)}
                    className="w-4 h-4 accent-[#1E3A5F]"
                  />
                  <span className="text-xs font-bold text-[#1E3A5F]">
                    Registrar mi primer hijo/a ahora
                  </span>
                </label>

                {addFirstChild && (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label htmlFor="onb-child-name" className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
                        Nombre del hijo/a
                      </label>
                      <input
                        id="onb-child-name"
                        type="text"
                        value={childName}
                        onChange={(e) => setChildName(e.target.value)}
                        placeholder="Ej. Lucas"
                        className="w-full p-2.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-sm font-bold text-[#1E3A5F] focus:border-[#4A90E2] focus:outline-none"
                      />
                    </div>

                    <div>
                      <span className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">Avatar</span>
                      <div className="flex flex-wrap gap-1.5">
                        {AVATAR_OPTIONS.map(av => (
                          <button
                            key={av}
                            type="button"
                            onClick={() => setChildAvatar(av)}
                            className={`w-10 h-10 rounded-full text-xl flex items-center justify-center border-2 transition ${
                              childAvatar === av ? 'border-[#1E3A5F] bg-blue-100 scale-110' : 'border-slate-200 bg-white'
                            }`}
                          >
                            {av}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <span className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">Color</span>
                        <div className="flex gap-2">
                          {COLOR_OPTIONS.map(col => (
                            <button
                              key={col.hex}
                              type="button"
                              aria-label={col.label}
                              onClick={() => setChildColor(col.hex)}
                              className={`w-7 h-7 rounded-full border-2 transition ${
                                childColor === col.hex ? 'scale-125 border-slate-900' : 'border-white'
                              }`}
                              style={{ backgroundColor: col.hex }}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="w-28">
                        <label htmlFor="onb-child-pts" className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
                          Pts iniciales
                        </label>
                        <input
                          id="onb-child-pts"
                          type="number"
                          min={0}
                          value={childInitialPoints}
                          onChange={(e) => setChildInitialPoints(e.target.value)}
                          className="w-full p-2 rounded-squircle-sm bg-white border-2 border-slate-200 text-sm font-bold text-amber-800"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100">
                  <label htmlFor="onb-rule" className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
                    Regla inicial de puntos
                  </label>
                  <select
                    id="onb-rule"
                    value={pointsRule}
                    onChange={(e) => setPointsRule(e.target.value)}
                    className="w-full p-2.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-xs font-bold text-[#1E3A5F]"
                  >
                    <option value="continuous">⭐ Acumulativo continuo (Recomendado)</option>
                  </select>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Si prefieres corte diario o semanal, podrás activarlo luego desde Ajustes al crear tu primer premio proporcional.
                  </p>
                </div>
              </>
            )}

            {error && (
              <div role="alert" className="flex items-start gap-2 p-2.5 rounded-squircle-sm bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-2">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => { setError(''); setStep(step - 1); }}
                  className="px-3 py-2 rounded-squircle-sm text-xs font-bold text-slate-500 hover:bg-slate-100 flex items-center gap-1"
                >
                  <ArrowLeft size={14} /> Atrás
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onCancelSignOut}
                  className="px-3 py-2 rounded-squircle-sm text-xs font-bold text-slate-400 hover:text-slate-600"
                >
                  Volver
                </button>
              )}

              {step < 3 ? (
                <ChunkyButton
                  variant="sky"
                  size="sm"
                  type="button"
                  onClick={handleNext}
                  className="text-xs font-extrabold"
                >
                  <span>Siguiente</span>
                  <ArrowRight size={14} />
                </ChunkyButton>
              ) : (
                <ChunkyButton
                  variant="mint"
                  size="sm"
                  type="submit"
                  disabled={isSubmitting}
                  className="text-xs font-extrabold"
                >
                  <CheckCircle2 size={15} />
                  <span>{isSubmitting ? 'Creando...' : 'Crear mi Hogar'}</span>
                </ChunkyButton>
              )}
            </div>
          </form>
        </GlassCard>
        </>
        )}
      </div>
    </div>
  );
};
