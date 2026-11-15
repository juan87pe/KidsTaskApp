import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Lock, Delete, X, AlertCircle, Fingerprint, CheckCircle2, Clock } from 'lucide-react';

export const PinGateModal = () => {
  const {
    isPinModalOpen,
    setIsPinModalOpen,
    verifyPin,
    resetMasterPinAndUnlock,
    verifyWebAuthn,
    getRemainingLockoutSeconds
  } = useApp();
  const [pin, setPin] = useState('');
  const [hasError, setHasError] = useState(false);
  const [biometricError, setBiometricError] = useState('');
  const [lockedSeconds, setLockedSeconds] = useState(0);
  const [isResetMode, setIsResetMode] = useState(false);
  const [resetSuccessMessage, setResetSuccessMessage] = useState(false);

  useEffect(() => {
    if (isPinModalOpen) {
      setPin('');
      setHasError(false);
      setBiometricError('');
      setIsResetMode(false);
      setResetSuccessMessage(false);
      setLockedSeconds(getRemainingLockoutSeconds ? getRemainingLockoutSeconds() : 0);
    }
  }, [isPinModalOpen, getRemainingLockoutSeconds]);

  useEffect(() => {
    if (!isPinModalOpen || lockedSeconds <= 0) return undefined;
    const timer = setInterval(() => {
      setLockedSeconds(prev => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [isPinModalOpen, lockedSeconds]);

  if (!isPinModalOpen) return null;

  const handleDigit = (digit) => {
    if (lockedSeconds > 0 && !isResetMode) return;
    setBiometricError('');
    setPin(prev => {
      if (prev.length >= 4) return prev;
      const nextPin = prev + digit;
      if (nextPin.length === 4) {
        if (isResetMode) {
          setResetSuccessMessage(true);
          setTimeout(async () => {
            await resetMasterPinAndUnlock(nextPin);
          }, 300);
        } else {
          setTimeout(async () => {
            const res = await verifyPin(nextPin);
            if (!res?.ok) {
              setHasError(true);
              setPin('');
              if (res?.lockedSeconds > 0) {
                setLockedSeconds(res.lockedSeconds);
              }
            }
          }, 80);
        }
      }
      return nextPin;
    });
    setHasError(false);
  };

  const handleDelete = () => {
    if (lockedSeconds > 0 && !isResetMode) return;
    setPin(prev => prev.slice(0, -1));
    setHasError(false);
  };

  const handleBiometricUnlock = async () => {
    setBiometricError('');
    const res = await verifyWebAuthn();
    if (res?.ok) {
      setIsResetMode(true);
      setPin('');
      setHasError(false);
    } else {
      setBiometricError(res?.error || 'No se pudo validar la biometría.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-md">
      <div className="relative w-full max-w-sm bg-[#FDFBF7] rounded-squircle-xl border-4 border-white shadow-2xl p-6 text-center">
        {/* Close button */}
        <button
          onClick={() => setIsPinModalOpen(false)}
          aria-label="Cerrar"
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-full transition"
        >
          <X size={20} />
        </button>

        {/* Lock Icon Header */}
        <div className={`w-16 h-16 mx-auto mb-3 rounded-full border-2 flex items-center justify-center shadow-inner transition-colors ${
          isResetMode ? 'bg-amber-100 border-amber-300 text-amber-700' : 'bg-blue-100 border-blue-300 text-[#1E3A5F]'
        }`}>
          {isResetMode ? <Fingerprint size={32} /> : <Lock size={30} />}
        </div>

        <h2 className="text-2xl font-bold text-[#1E3A5F]">
          {isResetMode ? 'Restablecer PIN' : 'Acceso a Padres'}
        </h2>
        <p className="text-xs font-semibold text-slate-500 mt-1 mb-4">
          {isResetMode
            ? 'Biometría validada. Ingresa tu nuevo PIN de 4 dígitos'
            : 'Ingresa el PIN de seguridad de 4 dígitos'}
        </p>

        {/* PIN Indicators */}
        <div className="flex justify-center gap-4 mb-6">
          {[0, 1, 2, 3].map(idx => (
            <div
              key={idx}
              className={`w-5 h-5 rounded-full border-2 transition-all duration-150 ${
                pin.length > idx
                  ? isResetMode ? 'bg-amber-600 border-amber-600 scale-110' : 'bg-[#1E3A5F] border-[#1E3A5F] scale-110'
                  : hasError
                  ? 'border-red-400 bg-red-50'
                  : 'border-slate-300 bg-white'
              }`}
            />
          ))}
        </div>

        {lockedSeconds > 0 && !isResetMode && (
          <div className="flex items-center justify-center gap-1.5 text-amber-700 bg-amber-50 border border-amber-200 rounded-xl py-2 px-3 text-xs font-bold mb-4">
            <Clock size={14} /> Demasiados intentos. Espera {lockedSeconds}s para intentar de nuevo.
          </div>
        )}

        {hasError && lockedSeconds === 0 && (
          <div className="flex items-center justify-center gap-1.5 text-red-600 text-xs font-bold mb-4 animate-shake">
            <AlertCircle size={14} /> PIN incorrecto. Intenta de nuevo.
          </div>
        )}

        {biometricError && (
          <div className="flex items-center justify-center gap-1.5 text-rose-600 bg-rose-50 border border-rose-200 rounded-xl py-2 px-3 text-xs font-bold mb-4">
            <AlertCircle size={14} /> {biometricError}
          </div>
        )}

        {resetSuccessMessage && (
          <div className="flex items-center justify-center gap-1.5 text-emerald-600 text-xs font-bold mb-4">
            <CheckCircle2 size={16} /> ¡PIN actualizado con éxito!
          </div>
        )}

        {/* Keypad Grid */}
        <div className="grid grid-cols-3 gap-3 max-w-[260px] mx-auto mb-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button
              key={num}
              disabled={lockedSeconds > 0 && !isResetMode}
              onClick={() => handleDigit(String(num))}
              className="h-14 rounded-squircle-md bg-white border-2 border-slate-200 shadow-chunky-slate font-bold text-2xl text-[#1E3A5F] hover:bg-slate-50 active:translate-y-1 active:border-b-2 transition disabled:opacity-40"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            disabled={lockedSeconds > 0 && !isResetMode}
            onClick={() => handleDigit('0')}
            className="h-14 rounded-squircle-md bg-white border-2 border-slate-200 shadow-chunky-slate font-bold text-2xl text-[#1E3A5F] hover:bg-slate-50 active:translate-y-1 active:border-b-2 transition disabled:opacity-40"
          >
            0
          </button>
          <button
            disabled={lockedSeconds > 0 && !isResetMode}
            onClick={handleDelete}
            aria-label="Borrar"
            className="h-14 rounded-squircle-md bg-rose-50 border-2 border-rose-200 text-rose-600 shadow-chunky-gray flex items-center justify-center active:translate-y-1 transition disabled:opacity-40"
          >
            <Delete size={22} />
          </button>
        </div>

        {/* Biometric Recovery Option [REQ-AUTH-009] */}
        {!isResetMode ? (
          <button
            onClick={handleBiometricUnlock}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline transition"
          >
            <Fingerprint size={16} />
            <span>¿Olvidaste tu PIN? Desbloquear con Huella</span>
          </button>
        ) : (
          <button
            onClick={() => { setIsResetMode(false); setPin(''); }}
            className="mt-4 text-xs font-semibold text-slate-400 hover:text-slate-600 underline"
          >
            Cancelar restablecimiento
          </button>
        )}
      </div>
    </div>
  );
};
