import React, { useState, useEffect, useMemo } from 'react';
import { Lock } from 'lucide-react';
import { Modal } from '../Common/Modal';
import { ChunkyButton } from '../Common/ChunkyButton';
import { RewardSearchPicker } from './RewardSearchPicker';
import { useApp } from '../../context/AppContext';
import { AppIcon } from '../Common/AppIcon';

export const GrantCouponModal = ({ isOpen, onClose, reward = null, onGranted = null }) => {
  const { data, grantCouponToChild } = useApp();
  const childrenList = data.children || [];
  const rewardsList = data.rewards || [];

  const getEligibleChildrenFor = (target) => {
    if (!target) return childrenList;
    const avail = Array.isArray(target.availableFor) ? target.availableFor[0] : target.availableFor;
    if (!avail || avail === 'all') return childrenList;
    const specific = childrenList.filter(c => c.id === avail);
    return specific.length > 0 ? specific : childrenList;
  };

  const [selectedRewardId, setSelectedRewardId] = useState(reward?.id || '');
  const [selectedChildId, setSelectedChildId] = useState('');
  const [reason, setReason] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const activeReward = useMemo(() => {
    if (reward) return reward;
    return rewardsList.find(r => r.id === selectedRewardId) || null;
  }, [reward, rewardsList, selectedRewardId]);

  const eligibleChildren = useMemo(
    () => getEligibleChildrenFor(activeReward),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeReward, childrenList]
  );

  // Reset modal state on open
  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setReason('');
    if (reward) {
      setSelectedRewardId(reward.id);
      const eligible = getEligibleChildrenFor(reward);
      setSelectedChildId(eligible[0]?.id || '');
    } else {
      const firstUnlocked = rewardsList.find(r => !r.isLocked) || null;
      setSelectedRewardId(firstUnlocked?.id || '');
      const eligible = getEligibleChildrenFor(firstUnlocked);
      setSelectedChildId(eligible[0]?.id || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, reward?.id]);

  // Recalculate selectedChildId whenever the chosen reward changes and previous child is no longer eligible
  useEffect(() => {
    if (!isOpen) return;
    if (eligibleChildren.length === 0) {
      setSelectedChildId('');
      return;
    }
    if (!eligibleChildren.some(c => c.id === selectedChildId)) {
      setSelectedChildId(eligibleChildren[0].id);
    }
  }, [isOpen, eligibleChildren, selectedChildId]);

  if (!isOpen) return null;

  const isLocked = Boolean(activeReward?.isLocked);
  const canSubmit = Boolean(activeReward && !isLocked && selectedChildId);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeReward) {
      setErrorMsg('Selecciona un premio disponible.');
      return;
    }
    if (activeReward.isLocked) {
      setErrorMsg('Este premio está bloqueado. Desbloquéalo primero en Premios para otorgarlo como cupón.');
      return;
    }
    if (!selectedChildId) return;
    const res = grantCouponToChild(selectedChildId, activeReward.id, reason.trim());
    if (res?.ok) {
      onGranted?.(res.coupon, selectedChildId);
      onClose();
    } else if (res?.error) {
      setErrorMsg(res.error);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={reward ? '🎟️ Asignar como Cupón' : '🎟️ Dar Cupón'}
      subtitle={
        reward
          ? `Entrega "${reward.title}" sin descontar puntos`
          : 'Busca y elige un premio desbloqueado para entregarlo como cupón'
      }
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {reward ? (
          <div
            className={`p-3 rounded-squircle-sm border flex items-center gap-3 ${
              isLocked ? 'bg-slate-100 border-slate-300' : 'bg-purple-50 border-purple-200'
            }`}
          >
            <AppIcon value={reward.iconSvg} fallback="🎁" size={34} />
            <div>
              <h4 className="font-extrabold text-sm text-[#1E3A5F]">{reward.title}</h4>
              <p className={`text-[11px] font-semibold ${isLocked ? 'text-rose-700' : 'text-purple-700'}`}>
                {isLocked
                  ? 'Premio bloqueado — desbloquéalo primero en Premios para otorgarlo como cupón.'
                  : 'Cupón persistente (inmune al cierre diario/semanal)'}
              </p>
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1.5 uppercase">
              Elige el premio:
            </label>
            <RewardSearchPicker
              rewards={rewardsList}
              childrenList={childrenList}
              mode="single"
              selectedIds={selectedRewardId ? [selectedRewardId] : []}
              onChangeSelectedIds={(ids) => {
                setSelectedRewardId(ids[0] || '');
                setErrorMsg('');
              }}
              disableLocked={true}
              lockedBadgeText="Bloqueado"
              lockedHintText="Los premios bloqueados no se pueden dar como cupón. Desbloquéalos primero en Premios."
              searchPlaceholder="Buscar premio disponible por nombre..."
            />
          </div>
        )}

        {errorMsg && (
          <p role="alert" className="text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-squircle-sm px-2.5 py-1.5 flex items-center gap-1.5">
            <Lock size={12} className="shrink-0" />
            <span>{errorMsg}</span>
          </p>
        )}

        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1.5 uppercase">
            Selecciona el hijo:
          </label>
          <div className="grid grid-cols-2 gap-2">
            {eligibleChildren.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedChildId(c.id)}
                className={`p-2.5 rounded-squircle-sm border-2 text-xs font-bold flex items-center justify-center gap-2 transition ${
                  selectedChildId === c.id
                    ? 'border-purple-600 bg-purple-600 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-purple-300'
                }`}
              >
                <AppIcon value={c.avatar} fallback="🧒" size={18} />
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
            Motivo (Opcional):
          </label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ej. Compensación, premio sorpresa..."
            className="w-full p-2.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-xs font-medium text-slate-700 focus:border-purple-400 focus:outline-none"
          />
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
            variant="sky"
            size="sm"
            type="submit"
            disabled={!canSubmit}
            className="text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirmar y Dar Cupón 🎟️
          </ChunkyButton>
        </div>
      </form>
    </Modal>
  );
};
