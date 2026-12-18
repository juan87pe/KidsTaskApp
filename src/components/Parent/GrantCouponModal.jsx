import React, { useState, useEffect } from 'react';
import { Modal } from '../Common/Modal';
import { ChunkyButton } from '../Common/ChunkyButton';
import { useApp } from '../../context/AppContext';

export const GrantCouponModal = ({ isOpen, onClose, reward = null, onGranted = null }) => {
  const { data, grantCouponToChild } = useApp();
  const childrenList = data.children || [];

  const getEligibleChildren = () => {
    if (!reward) return childrenList;
    const avail = Array.isArray(reward.availableFor) ? reward.availableFor[0] : reward.availableFor;
    if (!avail || avail === 'all') return childrenList;
    const specific = childrenList.filter(c => c.id === avail);
    return specific.length > 0 ? specific : childrenList;
  };

  const eligibleChildren = getEligibleChildren();
  const [selectedChildId, setSelectedChildId] = useState(eligibleChildren[0]?.id || '');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const eligible = getEligibleChildren();
    setSelectedChildId(eligible[0]?.id || '');
    setReason('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, reward?.id]);

  if (!isOpen || !reward) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedChildId) return;
    const res = grantCouponToChild(selectedChildId, reward.id, reason.trim());
    if (res?.ok) {
      onGranted?.(res.coupon, selectedChildId);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="🎟️ Asignar como Cupón"
      subtitle={`Entrega "${reward.title}" sin descontar puntos`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 rounded-squircle-sm bg-purple-50 border border-purple-200 flex items-center gap-3">
          <span className="text-3xl">{reward.iconSvg || '🎁'}</span>
          <div>
            <h4 className="font-extrabold text-sm text-[#1E3A5F]">{reward.title}</h4>
            <p className="text-[11px] font-semibold text-purple-700">
              Cupón persistente (inmune al cierre diario/semanal)
            </p>
          </div>
        </div>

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
                <span>{c.avatar}</span>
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
            className="text-xs font-bold"
          >
            Confirmar y Dar Cupón 🎟️
          </ChunkyButton>
        </div>
      </form>
    </Modal>
  );
};
