import React, { useState, useEffect } from 'react';
import { Star, AlertTriangle, Sparkles } from 'lucide-react';
import { Modal } from '../Common/Modal';
import { ChunkyButton } from '../Common/ChunkyButton';
import { useApp } from '../../context/AppContext';
import { AppIcon } from '../Common/AppIcon';

export const QuickPointsModal = ({ isOpen, onClose, initialIsBonus = true }) => {
  const { data, applyQuickPoints } = useApp();
  const [selectedChildId, setSelectedChildId] = useState(data.children[0]?.id || '');
  const [isBonus, setIsBonus] = useState(initialIsBonus);
  const [pointsInput, setPointsInput] = useState('10');
  const [reason, setReason] = useState('');

  useEffect(() => {
    setIsBonus(initialIsBonus);
    setPointsInput('10');
    setReason('');
    if (isOpen && data.children[0]?.id && !data.children.some(c => c.id === selectedChildId)) {
      setSelectedChildId(data.children[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialIsBonus, isOpen]);

  if (!isOpen) return null;

  const parsedPoints = Number(pointsInput);
  const isValidPoints = Number.isInteger(parsedPoints) && parsedPoints >= 1;
  const selectedChild = data.children.find(c => c.id === selectedChildId) || data.children[0];
  const exceedsBalance = !isBonus && isValidPoints && selectedChild && parsedPoints > (selectedChild.currentPoints || 0);

  const quickPills = isBonus ? [5, 10, 15, 20, 50] : [5, 10, 15, 20];
  const commonReasons = isBonus
    ? ['Ayudar a su hermana', 'Excelente actitud', 'Ayudar sin que se lo pidan', 'Comportamiento ejemplar', 'Compartir con hermano']
    : ['No ordenar tras jugar', 'No hacer caso tras 3 avisos', 'Discusión / Falta de respeto', 'No recoger juguetes', 'Uso excesivo de pantallas'];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidPoints) return;
    applyQuickPoints(selectedChildId, parsedPoints, reason || (isBonus ? 'Bono especial' : 'Sanción'), isBonus);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isBonus ? '🌟 Otorgar Bono Rápido' : '⚠️ Aplicar Sanción de Puntos'}
      subtitle="Ajusta puntos en tiempo real para incentivar o corregir comportamientos"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Toggle Bonus / Penalty */}
        <div className="flex bg-slate-200 p-1 rounded-squircle-md">
          <button
            type="button"
            onClick={() => setIsBonus(true)}
            className={`flex-1 py-2 rounded-squircle-sm text-xs font-extrabold transition ${
              isBonus ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            🌟 Otorgar Bono
          </button>
          <button
            type="button"
            onClick={() => setIsBonus(false)}
            className={`flex-1 py-2 rounded-squircle-sm text-xs font-extrabold transition ${
              !isBonus ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            ⚠️ Aplicar Sanción
          </button>
        </div>

        {/* Child Selector */}
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1.5 uppercase">
            Hijo:
          </label>
          <div className="grid grid-cols-2 gap-2">
            {data.children.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedChildId(c.id)}
                className={`p-2.5 rounded-squircle-sm border-2 font-bold text-xs flex items-center justify-center gap-2 transition ${
                  selectedChildId === c.id
                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <AppIcon value={c.avatar} fallback="🧒" size={18} />
                <span>{c.name} ({c.currentPoints} pts)</span>
              </button>
            ))}
          </div>
        </div>

        {/* Points Quick Selector + Custom Input */}
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1.5 uppercase">
            Cantidad de Puntos:
          </label>
          <div className="flex gap-2 mb-2.5">
            {quickPills.map(p => (
              <button
                key={p}
                type="button"
                onClick={() => setPointsInput(String(p))}
                className={`flex-1 py-2 rounded-squircle-sm font-extrabold text-sm border-2 transition ${
                  isValidPoints && parsedPoints === p
                    ? isBonus
                      ? 'bg-amber-400 border-amber-500 text-amber-950 shadow-sm'
                      : 'bg-rose-500 border-rose-600 text-white shadow-sm'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {isBonus ? `+${p} ⭐` : `-${p} ⭐`}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="quick-points-custom" className="text-xs font-bold text-slate-600 whitespace-nowrap">
              Cantidad personalizada:
            </label>
            <input
              id="quick-points-custom"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              value={pointsInput}
              onChange={(e) => setPointsInput(e.target.value)}
              placeholder="Ej. 37"
              className={`flex-1 p-2 rounded-squircle-sm bg-white border-2 text-sm font-extrabold text-[#1E3A5F] focus:outline-none ${
                pointsInput !== '' && !isValidPoints
                  ? 'border-rose-400 focus:border-rose-500'
                  : isBonus
                  ? 'border-emerald-200 focus:border-emerald-400'
                  : 'border-rose-200 focus:border-rose-400'
              }`}
            />
            <span className="text-xs font-extrabold text-slate-500">pts</span>
          </div>

          {pointsInput !== '' && !isValidPoints && (
            <p className="text-[11px] font-bold text-rose-600 mt-1">
              Ingresa un número entero mayor o igual a 1.
            </p>
          )}

          {exceedsBalance && (
            <p className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-squircle-sm px-2.5 py-1.5 mt-2 flex items-center gap-1.5">
              <AlertTriangle size={13} className="shrink-0 text-amber-600" />
              <span>
                {selectedChild.name} tiene {selectedChild.currentPoints} pts; su saldo quedará en 0 pts (sin saldo negativo).
              </span>
            </p>
          )}
        </div>

        {/* Motivo Frecuente */}
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1.5 uppercase">
            Motivo / Razón:
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {commonReasons.map((r, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setReason(r)}
                className="text-[11px] font-semibold px-2 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200"
              >
                {r}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full p-2.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-sm text-[#1E3A5F] font-semibold focus:border-sky-400 focus:outline-none"
            placeholder="Escribe un motivo personalizado..."
          />
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-squircle-sm text-xs font-bold text-slate-500 hover:bg-slate-100"
          >
            Cancelar
          </button>
          <ChunkyButton
            variant={isBonus ? 'green' : 'coral'}
            size="sm"
            type="submit"
            disabled={!isValidPoints}
            className="text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isBonus ? 'Confirmar Bono' : 'Confirmar Sanción'}
          </ChunkyButton>
        </div>

      </form>
    </Modal>
  );
};
