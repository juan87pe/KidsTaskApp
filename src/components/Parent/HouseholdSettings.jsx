import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Users, Shield, Key, Plus, Trash2, Edit2, RotateCcw, Check, Sparkles, Fingerprint } from 'lucide-react';
import { GlassCard } from '../Common/GlassCard';
import { ChunkyButton } from '../Common/ChunkyButton';
import { AutoLiquidationModal } from './AutoLiquidationModal';
import { ConfirmActionModal } from '../Common/ConfirmActionModal';

export const HouseholdSettings = ({ onOpenAddChild, onOpenAddTutor }) => {
  const {
    data,
    saveChild,
    deleteChild,
    updateFamilySettings,
    registerWebAuthn,
    resetAllData
  } = useApp();

  const [pinInput, setPinInput] = useState('');
  const [confirmDeleteChild, setConfirmDeleteChild] = useState(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [pinSavedMessage, setPinSavedMessage] = useState(false);
  const [biometricStatus, setBiometricStatus] = useState('');
  const [isAutoLiqModalOpen, setIsAutoLiqModalOpen] = useState(false);
  const [pendingRule, setPendingRule] = useState('daily_reset');
  const [ruleError, setRuleError] = useState('');

  const handleSavePin = async (e) => {
    e.preventDefault();
    if (pinInput.length === 4) {
      await updateFamilySettings({ masterPin: pinInput });
      setPinInput('');
      setPinSavedMessage(true);
      setTimeout(() => setPinSavedMessage(false), 2000);
    }
  };

  const handleRegisterWebAuthn = async () => {
    const res = await registerWebAuthn();
    if (res?.ok) {
      setBiometricStatus('¡Biometría registrada correctamente!');
    } else {
      setBiometricStatus(res?.error || 'No se pudo registrar la biometría.');
    }
  };

  const handleRuleChange = (rule) => {
    if (rule === 'daily_reset' || rule === 'weekly_reset') {
      setPendingRule(rule);
      setIsAutoLiqModalOpen(true);
    } else {
      updateFamilySettings({
        pointsRule: 'continuous',
        autoLiquidation: {
          ...(data.family?.autoLiquidation || {}),
          enabled: false
        }
      });
    }
  };

  const handleSaveAutoLiquidation = async (autoLiqConfig) => {
    setRuleError('');
    const res = await updateFamilySettings({
      pointsRule: pendingRule,
      autoLiquidation: autoLiqConfig
    });
    if (res && !res.ok && res.error) {
      setRuleError(res.error);
      return;
    }
    setIsAutoLiqModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-24 select-none">
      
      {/* Header */}
      <div className="pt-2">
        <h2 className="text-2xl font-extrabold text-[#1E3A5F]">
          ⚙️ Miembros del Hogar & Ajustes
        </h2>
        <p className="text-xs font-semibold text-slate-500">
          Gestiona hijos, tutores administradores, reglas de puntos y seguridad familiar
        </p>
      </div>

      {/* 1. Sección Hijos del Hogar */}
      <GlassCard className="p-5 border-2 border-slate-200">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xl">🧒</span>
            <h3 className="font-extrabold text-base text-[#1E3A5F]">
              Hijos Registrados ({data.children.length})
            </h3>
          </div>

          <ChunkyButton
            variant="sky"
            size="sm"
            onClick={onOpenAddChild}
            className="text-xs font-bold"
          >
            <Plus size={14} /> Agregar Hijo
          </ChunkyButton>
        </div>

        <div className="space-y-2.5">
          {data.children.map(child => (
            <div
              key={child.id}
              className="flex items-center justify-between p-3 rounded-squircle-sm border-2 bg-white"
              style={{ borderColor: child.borderColor }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center text-2xl border-2 shadow-sm"
                  style={{ backgroundColor: child.bgColor, borderColor: child.colorTheme }}
                >
                  {child.avatar}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#1E3A5F]">
                    {child.name}
                  </h4>
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <span>{child.level}</span>
                    <span>•</span>
                    <span className="text-amber-700 font-bold">⭐ {child.currentPoints} pts</span>
                  </div>
                </div>
              </div>

              <button
                disabled={data.children.length <= 1}
                onClick={() => setConfirmDeleteChild(child)}
                className={`p-2 rounded text-slate-400 hover:text-rose-600 transition ${
                  data.children.length <= 1 ? 'opacity-30 cursor-not-allowed' : ''
                }`}
                title="Eliminar hijo"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* 2. Sección Padres y Tutores */}
      <GlassCard className="p-5 border-2 border-slate-200">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xl">👨‍👩‍👧</span>
            <h3 className="font-extrabold text-base text-[#1E3A5F]">
              Padres & Tutores ({data.tutors.length})
            </h3>
          </div>

          <ChunkyButton
            variant="gray"
            size="sm"
            onClick={onOpenAddTutor}
            className="text-xs font-bold"
          >
            <Plus size={14} /> Agregar Tutor
          </ChunkyButton>
        </div>

        <div className="space-y-2.5">
          {data.tutors.map(tutor => (
            <div
              key={tutor.id}
              className="flex items-center justify-between p-3 rounded-squircle-sm bg-slate-50 border border-slate-200 text-xs"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{tutor.avatar || '👤'}</span>
                <div>
                  <h4 className="font-bold text-sm text-[#1E3A5F]">
                    {tutor.name}
                  </h4>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {tutor.email || 'Acceso Local'} •{' '}
                    <strong className="text-sky-700">
                      {tutor.role === 'admin' ? 'Administrador' : tutor.role === 'tutor' ? 'Cuidador / Tutor' : tutor.role}
                    </strong>
                  </span>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                Activo
              </span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* 3. Reglas de Acumulación de Puntos */}
      <GlassCard className="p-5 border-2 border-slate-200">
        <h3 className="font-extrabold text-base text-[#1E3A5F] mb-1">
          ⚙️ Reglas de Puntos & Gamificación
        </h3>
        <p className="text-xs text-slate-500 mb-3">
          Elige cómo caducan o se conservan las estrellas ganadas por los niños
        </p>

        <div className="space-y-2">
          {[
            {
              id: 'continuous',
              title: '⭐ Modo Acumulativo Continuo (Recomendado)',
              desc: 'Los puntos nunca caducan; se guardan día a día para canjear premios mayores.'
            },
            {
              id: 'daily_reset',
              title: '🔄 Modo Canje Diario Obligatorio',
              desc: 'Los puntos sobrantes a las 23:59 se convierten en un cupón proporcional (requiere definir premio proporcional).'
            },
            {
              id: 'weekly_reset',
              title: '📅 Modo Reinicio Semanal',
              desc: 'Los domingos a las 23:59 los puntos sobrantes se convierten en un cupón proporcional (los cupones no caducan).'
            }
          ].map(opt => {
            const isSelected = data.family.pointsRule === opt.id || (opt.id === 'continuous' && data.family.pointsRule === 'cumulative');
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleRuleChange(opt.id)}
                className={`w-full p-3.5 rounded-squircle-sm border-2 text-left transition flex items-center justify-between ${
                  isSelected
                    ? 'border-[#1E3A5F] bg-blue-50/50 text-[#1E3A5F] shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div>
                  <span className="font-extrabold text-xs block">{opt.title}</span>
                  <span className="text-[11px] font-medium text-slate-500 mt-0.5 block">{opt.desc}</span>
                </div>
                {isSelected && (
                  <Check size={18} className="text-sky-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {ruleError && (
          <div role="alert" className="mt-3 p-2.5 rounded-squircle-sm bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold">
            {ruleError}
          </div>
        )}

        {/* Indicador de Auto-Liquidación Proporcional activa */}
        {data.family.autoLiquidation?.enabled && (
          <div className="mt-3 p-3 rounded-squircle-sm bg-purple-50 border border-purple-200 flex items-center justify-between">
            <div className="text-xs">
              <span className="font-bold text-purple-900 block">💡 Auto-liquidación activa al cierre:</span>
              <span className="text-purple-700 font-semibold">
                {data.family.autoLiquidation.rewardType === 'money_allowance'
                  ? `Dinero / Paga (${data.family.autoLiquidation.conversionRate} ${data.family.autoLiquidation.currencySymbol || '$'} por punto)`
                  : `${data.family.autoLiquidation.rewardTitle || 'Premio proporcional'} (${data.family.autoLiquidation.pointsPerUnitBase || 20} pts = ${data.family.autoLiquidation.unitsPerBase || 20} ${data.family.autoLiquidation.unitLabel || 'min'})`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setPendingRule(data.family.pointsRule || 'daily_reset');
                setIsAutoLiqModalOpen(true);
              }}
              className="text-xs font-bold text-purple-800 underline hover:text-purple-950"
            >
              Configurar
            </button>
          </div>
        )}
      </GlassCard>

      {/* Modal Asistente de Premio Proporcional Obligatorio */}
      <AutoLiquidationModal
        isOpen={isAutoLiqModalOpen}
        onClose={() => setIsAutoLiqModalOpen(false)}
        initialConfig={data.family?.autoLiquidation}
        targetRule={pendingRule}
        currentRule={data.family?.pointsRule || 'continuous'}
        onSave={handleSaveAutoLiquidation}
        rewards={data.rewards || []}
      />

      {/* 4. PIN Maestro de Seguridad */}
      <GlassCard className="p-5 border-2 border-slate-200">
        <h3 className="font-extrabold text-base text-[#1E3A5F] mb-1 flex items-center gap-1.5">
          <Key size={16} className="text-amber-500" />
          <span>PIN Maestro de Acceso a Padres</span>
        </h3>
        <p className="text-xs text-slate-500 mb-3">
          Código de 4 dígitos requerido para entrar al panel administrativo
        </p>

        <form onSubmit={handleSavePin} className="flex items-center gap-3">
          <input
            type="password"
            maxLength={4}
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
            className="w-32 p-2.5 text-center tracking-widest font-extrabold text-xl rounded-squircle-sm bg-white border-2 border-slate-300 focus:border-[#1E3A5F] focus:outline-none"
            placeholder="••••"
          />

          <ChunkyButton
            variant="slate"
            size="sm"
            type="submit"
            className="text-xs font-bold"
          >
            Actualizar PIN
          </ChunkyButton>

          {pinSavedMessage && (
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 animate-fadeIn">
              <Check size={14} /> ¡PIN Guardado!
            </span>
          )}
        </form>

        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-500">
            <span className="font-bold text-[#1E3A5F] block">Respaldo Biométrico (WebAuthn)</span>
            <span>
              {data.family?.webAuthnCredentialId
                ? 'Credencial registrada en este dispositivo'
                : 'Registra tu huella/Face ID para recuperar el PIN si lo olvidas'}
            </span>
          </div>
          <ChunkyButton
            variant="sky"
            size="sm"
            type="button"
            onClick={handleRegisterWebAuthn}
            className="text-xs font-bold flex items-center gap-1.5"
          >
            <Fingerprint size={14} />
            <span>{data.family?.webAuthnCredentialId ? 'Re-registrar Biometría' : 'Registrar Biometría'}</span>
          </ChunkyButton>
          {biometricStatus && (
            <p className="w-full text-xs font-bold text-sky-700 mt-1">{biometricStatus}</p>
          )}
        </div>
      </GlassCard>

      {/* 5. Peligro: Reiniciar Datos Demo */}
      <div className="pt-2 text-center">
        <button
          onClick={() => setConfirmResetAll(true)}
          className="text-xs font-bold text-slate-400 hover:text-rose-600 flex items-center justify-center gap-1 mx-auto transition"
        >
          <RotateCcw size={13} /> Restablecer datos de prueba iniciales
        </button>
      </div>

      <ConfirmActionModal
        isOpen={Boolean(confirmDeleteChild)}
        onClose={() => setConfirmDeleteChild(null)}
        title="⚠️ ¿Eliminar perfil de hijo?"
        description={
          confirmDeleteChild
            ? `Se eliminará el perfil de "${confirmDeleteChild.name}" y sus asignaciones del hogar.`
            : ''
        }
        confirmLabel="Sí, eliminar perfil"
        confirmVariant="coral"
        onConfirm={() => {
          if (confirmDeleteChild) deleteChild(confirmDeleteChild.id);
          setConfirmDeleteChild(null);
        }}
      />

      <ConfirmActionModal
        isOpen={confirmResetAll}
        onClose={() => setConfirmResetAll(false)}
        title="⚠️ ¿Restablecer todos los datos?"
        description="Se volverán a cargar los datos iniciales de demostración y se perderán los cambios locales actuales."
        confirmLabel="Sí, restablecer todo"
        confirmVariant="coral"
        onConfirm={() => {
          resetAllData();
          setConfirmResetAll(false);
        }}
      />

    </div>
  );
};
