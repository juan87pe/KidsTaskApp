import React, { useState, useEffect } from 'react';
import { Lock, AlertCircle } from 'lucide-react';
import { Modal } from '../Common/Modal';
import { ChunkyButton } from '../Common/ChunkyButton';
import { RewardSearchPicker } from './RewardSearchPicker';
import { useApp } from '../../context/AppContext';

const DEFAULT_DURATION = '2 Días';
const DEFAULT_REASON = '';

export const RewardLockModal = ({ isOpen, onClose, targetReward = null }) => {
  const { data, lockRewards } = useApp();
  const [duration, setDuration] = useState(DEFAULT_DURATION);
  const [reason, setReason] = useState(DEFAULT_REASON);
  const [selectedRewardIds, setSelectedRewardIds] = useState([]);

  useEffect(() => {
    if (!isOpen) return;
    setDuration(DEFAULT_DURATION);
    setReason(DEFAULT_REASON);
    setSelectedRewardIds(targetReward ? [targetReward.id] : []);
  }, [isOpen, targetReward?.id]);

  if (!isOpen) return null;

  const isMultiMode = !targetReward;
  const idsToLock = isMultiMode ? selectedRewardIds : [targetReward.id];
  const canSubmit = idsToLock.length > 0;

  const handleConfirm = () => {
    if (!canSubmit) return;
    const now = Date.now();
    let untilStr = new Date(now + 2 * 86400000).toISOString();
    let lockDuration = '2 días';
    if (duration === '1 Día') { untilStr = new Date(now + 1 * 86400000).toISOString(); lockDuration = '1 día'; }
    if (duration === '2 Días') { untilStr = new Date(now + 2 * 86400000).toISOString(); lockDuration = '2 días'; }
    if (duration === '1 Semana') { untilStr = new Date(now + 7 * 86400000).toISOString(); lockDuration = '1 semana'; }
    if (duration === 'Indefinido') { untilStr = null; lockDuration = 'Indefinido'; }

    lockRewards(idsToLock, {
      lockUntil: untilStr,
      lockReason: reason.trim() || 'Restricción parental temporal',
      lockDuration
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={targetReward ? `🔒 Bloqueo Temporal: ${targetReward.title}` : '🔒 Bloquear Premios'}
      subtitle={
        targetReward
          ? 'Suspende temporalmente el canje de este premio para los niños'
          : 'Busca y selecciona uno o varios premios para suspender su canje'
      }
    >
      <div className="space-y-4">

        {isMultiMode && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-extrabold text-[#1E3A5F] uppercase">
                Selecciona los premios a bloquear:
              </label>
              {selectedRewardIds.length > 0 && (
                <span className="text-[11px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
                  {selectedRewardIds.length} seleccionado{selectedRewardIds.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
            <RewardSearchPicker
              rewards={data.rewards || []}
              childrenList={data.children || []}
              mode="multi"
              selectedIds={selectedRewardIds}
              onChangeSelectedIds={setSelectedRewardIds}
              disableLocked={true}
              lockedBadgeText="Ya bloqueado"
              lockedHintText="Los premios que ya están bloqueados aparecen deshabilitados para no desbloquearlos por error."
              searchPlaceholder="Buscar premio para bloquear..."
            />
          </div>
        )}
        
        {/* Duration selector */}
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1.5 uppercase">
            Duración de la Restricción:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {['1 Día', '2 Días', '1 Semana', 'Indefinido'].map(opt => (
              <button
                key={opt}
                type="button"
                onClick={() => setDuration(opt)}
                className={`py-2 px-3 rounded-squircle-sm text-xs font-bold border-2 transition ${
                  duration === opt
                    ? 'bg-rose-500 text-white border-rose-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Motivo */}
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1.5 uppercase">
            Motivo del Bloqueo (visible para el niño):
          </label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full p-2.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-sm font-semibold text-[#1E3A5F] focus:border-rose-400 focus:outline-none"
            placeholder="Ej. Descanso por semana de exámenes"
          />
        </div>

        <div className="p-3 rounded-squircle-sm bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle size={15} className="shrink-0" />
          <span>El botón de canje se deshabilitará con un candado en la tienda del niño.</span>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-squircle-sm text-xs font-bold text-slate-500 hover:bg-slate-100"
          >
            Cancelar
          </button>

          <ChunkyButton
            variant="coral"
            size="sm"
            disabled={!canSubmit}
            onClick={handleConfirm}
            className="text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isMultiMode && idsToLock.length > 1
              ? `Confirmar Bloqueo (${idsToLock.length}) 🔒`
              : 'Confirmar Bloqueo 🔒'}
          </ChunkyButton>
        </div>

      </div>
    </Modal>
  );
};
