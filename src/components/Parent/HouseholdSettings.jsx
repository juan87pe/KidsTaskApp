import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AppIcon } from '../Common/AppIcon';
import { Key, Plus, Trash2, RotateCcw, Check, Cloud, LogOut, Home, Link2 } from 'lucide-react';
import { GlassCard } from '../Common/GlassCard';
import { ChunkyButton } from '../Common/ChunkyButton';
import { AutoLiquidationModal } from './AutoLiquidationModal';
import { ConfirmActionModal } from '../Common/ConfirmActionModal';

export const HouseholdSettings = ({ onOpenAddChild, onOpenAddTutor, onOpenInviteParent }) => {
  const {
    data,
    authUser,
    cloudFamilyId,
    signOutUser,
    deleteChild,
    updateFamilySettings,
    resetAllData
  } = useApp();

  const canInviteByGoogle = Boolean(
    cloudFamilyId && authUser && (!data.family?.ownerUid || data.family.ownerUid === authUser.uid)
  );

  const [familyNameInput, setFamilyNameInput] = useState(data.family?.name || '');
  const [familySavedMessage, setFamilySavedMessage] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [confirmDeleteChild, setConfirmDeleteChild] = useState(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [pinSavedMessage, setPinSavedMessage] = useState(false);
  const [isAutoLiqModalOpen, setIsAutoLiqModalOpen] = useState(false);
  const [pendingRule, setPendingRule] = useState('daily_reset');
  const [ruleError, setRuleError] = useState('');

  const handleSaveFamilyName = async (e) => {
    e.preventDefault();
    if (!familyNameInput.trim()) return;
    await updateFamilySettings({ name: familyNameInput.trim() });
    setFamilySavedMessage(true);
    setTimeout(() => setFamilySavedMessage(false), 2000);
  };

  const handleSavePin = async (e) => {
    e.preventDefault();
    if (pinInput.length === 4) {
      await updateFamilySettings({ masterPin: pinInput });
      setPinInput('');
      setPinSavedMessage(true);
      setTimeout(() => setPinSavedMessage(false), 2000);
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

      {/* 0. Cuenta & Sincronización Multidispositivo */}
      <GlassCard className="p-5 border-2 border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Home size={18} className="text-[#4A90E2]" />
            <h3 className="font-extrabold text-base text-[#1E3A5F]">
              Hogar & Cuenta
            </h3>
          </div>
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
            cloudFamilyId ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
          }`}>
            <Cloud size={12} />
            {cloudFamilyId ? 'Sincronizado en la nube' : 'Modo Local'}
          </span>
        </div>

        <form onSubmit={handleSaveFamilyName} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={familyNameInput}
            onChange={(e) => setFamilyNameInput(e.target.value)}
            aria-label="Nombre de la familia"
            placeholder="Nombre de tu familia"
            className="flex-1 min-w-[180px] p-2.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-sm font-bold text-[#1E3A5F] focus:border-[#4A90E2] focus:outline-none"
          />
          <ChunkyButton variant="sky" size="sm" type="submit" className="text-xs font-bold">
            Guardar Nombre
          </ChunkyButton>
          {familySavedMessage && (
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
              <Check size={14} /> ¡Guardado!
            </span>
          )}
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
          <span className="font-semibold">
            {authUser?.email ? `Cuenta Google: ${authUser.email}` : 'Los datos se guardan en este dispositivo.'}
          </span>
          <button
            type="button"
            onClick={signOutUser}
            className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-800 transition"
          >
            <LogOut size={13} /> {authUser ? 'Cerrar sesión de Google' : 'Ir a pantalla de acceso'}
          </button>
        </div>
      </GlassCard>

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
          {data.children.length === 0 && (
            <p className="text-xs font-semibold text-slate-500 bg-slate-50 border border-dashed border-slate-300 rounded-squircle-sm p-3 text-center">
              Aún no hay hijos registrados. Pulsa &ldquo;Agregar Hijo&rdquo; para comenzar.
            </p>
          )}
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
                  <AppIcon value={child.avatar} fallback="🧒" size={30} />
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

          <div className="flex flex-wrap items-center gap-2">
            {canInviteByGoogle && onOpenInviteParent && (
              <ChunkyButton
                variant="sky"
                size="sm"
                onClick={onOpenInviteParent}
                className="text-xs font-bold"
              >
                <Link2 size={14} /> Invitar con Google
              </ChunkyButton>
            )}
            <ChunkyButton
              variant="gray"
              size="sm"
              onClick={onOpenAddTutor}
              className="text-xs font-bold"
            >
              <Plus size={14} /> Agregar Tutor
            </ChunkyButton>
          </div>
        </div>

        <div className="space-y-2.5">
          {data.tutors.map(tutor => (
            <div
              key={tutor.id}
              className="flex items-center justify-between p-3 rounded-squircle-sm bg-slate-50 border border-slate-200 text-xs"
            >
              <div className="flex items-center gap-3">
                <AppIcon value={tutor.avatar} fallback="👤" size={30} />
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
            inputMode="numeric"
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
      </GlassCard>

      {/* 5. Peligro: Reiniciar Configuración */}
      <div className="pt-2 text-center">
        <button
          onClick={() => setConfirmResetAll(true)}
          className="text-xs font-bold text-slate-400 hover:text-rose-600 flex items-center justify-center gap-1 mx-auto transition"
        >
          <RotateCcw size={13} /> Reiniciar configuración del hogar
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
        title="⚠️ ¿Reiniciar configuración del hogar?"
        description="Se borrarán los datos locales actuales y volverás al asistente inicial para configurar tu hogar desde cero."
        confirmLabel="Sí, reiniciar"
        confirmVariant="coral"
        onConfirm={() => {
          resetAllData();
          setConfirmResetAll(false);
        }}
      />

    </div>
  );
};
