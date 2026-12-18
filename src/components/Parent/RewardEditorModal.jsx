import React, { useState, useEffect } from 'react';
import { Modal } from '../Common/Modal';
import { ChunkyButton } from '../Common/ChunkyButton';
import { useApp } from '../../context/AppContext';

const normalizeAvailableFor = (val) => {
  if (Array.isArray(val)) return val[0] || 'all';
  return val || 'all';
};

export const RewardEditorModal = ({ isOpen, onClose, initialReward = null }) => {
  const { saveReward, data } = useApp();
  const [title, setTitle] = useState(initialReward?.title || '');
  const [pointsCost, setPointsCost] = useState(initialReward?.pointsCost ?? 100);
  const [iconSvg, setIconSvg] = useState(initialReward?.iconSvg || '🎁');
  const [availableFor, setAvailableFor] = useState(normalizeAvailableFor(initialReward?.availableFor));

  // Premio Proporcional (opcional para uso en daily_reset / weekly_reset)
  const [isProportional, setIsProportional] = useState(Boolean(initialReward?.isProportional));
  const [proportionalType, setProportionalType] = useState(initialReward?.proportionalType || 'time_minutes');
  const [pointsPerUnitBase, setPointsPerUnitBase] = useState(initialReward?.pointsPerUnitBase || 20);
  const [unitsPerBase, setUnitsPerBase] = useState(initialReward?.unitsPerBase || 20);
  const [unitLabel, setUnitLabel] = useState(initialReward?.unitLabel || 'min');

  // Premio Especial vinculado a tareas determinadas (REQ-REW-002)
  const [isSpecial, setIsSpecial] = useState(Boolean(initialReward?.isSpecial));
  const [requiredMasterTaskIds, setRequiredMasterTaskIds] = useState(initialReward?.requiredMasterTaskIds || []);
  const [requirementScope, setRequirementScope] = useState(initialReward?.requirementScope || 'daily');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setTitle(initialReward?.title || '');
    setPointsCost(initialReward?.pointsCost ?? 100);
    setIconSvg(initialReward?.iconSvg || '🎁');
    setAvailableFor(normalizeAvailableFor(initialReward?.availableFor));
    setIsProportional(Boolean(initialReward?.isProportional));
    setProportionalType(initialReward?.proportionalType || 'time_minutes');
    setPointsPerUnitBase(initialReward?.pointsPerUnitBase || 20);
    setUnitsPerBase(initialReward?.unitsPerBase || 20);
    setUnitLabel(initialReward?.unitLabel || 'min');
    setIsSpecial(Boolean(initialReward?.isSpecial));
    setRequiredMasterTaskIds(
      initialReward?.requiredMasterTaskIds ? [...initialReward.requiredMasterTaskIds] : []
    );
    setRequirementScope(initialReward?.requirementScope || 'daily');
    setSaveError('');
  }, [isOpen, initialReward]);

  if (!isOpen) return null;

  const isResetActive =
    data.family?.pointsRule === 'daily_reset' || data.family?.pointsRule === 'weekly_reset';
  const isActiveClosingReward = Boolean(
    initialReward?.id && isResetActive && data.family?.autoLiquidation?.rewardId === initialReward.id
  );

  const pointPresets = [3, 10, 20, 50, 100, 150];
  const iconList = ['🎮', '🍦', '🎪', '📱', '📺', '🍿', '🎁', '💵', '🍕', '🎬', '📚', '🎳'];
  const displayedIcons = iconSvg && !iconList.includes(iconSvg) ? [iconSvg, ...iconList] : iconList;

  const toggleRequiredTask = (mtId) => {
    setRequiredMasterTaskIds(prev =>
      prev.includes(mtId) ? prev.filter(id => id !== mtId) : [...prev, mtId]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaveError('');

    const parsedCost = pointsCost === '' ? (isSpecial ? 0 : 1) : Number(pointsCost);

    const res = saveReward({
      id: initialReward?.id,
      title: title.trim(),
      pointsCost: Math.max(isSpecial ? 0 : 1, Number.isNaN(parsedCost) ? 0 : parsedCost),
      iconSvg: iconSvg.trim() || '🎁',
      availableFor,
      isProportional,
      proportionalType: isProportional ? proportionalType : null,
      pointsPerUnitBase: isProportional ? Math.max(1, Number(pointsPerUnitBase) || 1) : null,
      unitsPerBase: isProportional ? Math.max(0.01, Number(unitsPerBase) || 1) : null,
      unitLabel: isProportional ? (unitLabel || (proportionalType === 'money_allowance' ? '$' : 'min')) : null,
      isSpecial,
      requiredMasterTaskIds: isSpecial ? requiredMasterTaskIds : [],
      requirementScope: isSpecial ? requirementScope : null
    });

    if (res && !res.ok && res.error) {
      setSaveError(res.error);
      return;
    }

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialReward ? '✏️ Editar Recompensa' : '🎁 Nueva Recompensa Familiar'}
      subtitle="Puntaje libre, opción proporcional para cortes o premio especial ligado a tareas"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
            Nombre del Premio:
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-2.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-sm font-semibold text-[#1E3A5F] focus:border-amber-400 focus:outline-none"
            placeholder="Ej. 1 hora de piscina el sábado"
          />
        </div>

        {/* Icons */}
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
            Icono SVG / Emoji:
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {displayedIcons.map(ic => (
              <button
                key={ic}
                type="button"
                onClick={() => setIconSvg(ic)}
                className={`w-9 h-9 rounded-squircle-sm text-lg flex items-center justify-center border-2 transition ${
                  iconSvg === ic ? 'border-amber-500 bg-amber-100 scale-110 shadow-sm' : 'border-slate-200 bg-white'
                }`}
              >
                {ic}
              </button>
            ))}
            <input
              type="text"
              aria-label="Icono personalizado"
              value={iconSvg}
              onChange={(e) => setIconSvg(e.target.value)}
              className="w-12 h-9 rounded-squircle-sm bg-white border-2 border-slate-200 text-center text-lg focus:border-amber-400 focus:outline-none"
              title="Escribe cualquier emoji personalizado"
            />
          </div>
        </div>

        {/* Cost in points (100% free scale) */}
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
            Costo en Puntos (Libre — {isSpecial ? 'desde 0 pts' : 'desde 1 pt'}):
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {pointPresets.map(pts => (
              <button
                key={pts}
                type="button"
                onClick={() => setPointsCost(pts)}
                className={`px-3 py-1 rounded-squircle-sm text-xs font-extrabold border-2 transition ${
                  Number(pointsCost) === pts
                    ? 'border-amber-500 bg-amber-400 text-amber-950 shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                ⭐ {pts}
              </button>
            ))}
          </div>
          <input
            type="number"
            aria-label="Costo en puntos"
            min={isSpecial ? 0 : 1}
            step={1}
            value={pointsCost}
            onChange={(e) => setPointsCost(e.target.value)}
            className="w-full p-2.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-sm font-bold text-amber-800 focus:outline-none"
          />
        </div>

        {/* Premio Proporcional (para auto-canje en corte diario/semanal) */}
        <div className="p-3 rounded-squircle-sm border-2 border-emerald-200 bg-emerald-50/50 space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-xs font-extrabold text-emerald-900 block">
                ⚖️ Premio Proporcional (Tiempo / Dinero)
              </label>
              <p className="text-[11px] text-emerald-700">
                Permite convertir puntos sobrantes proporcionalmente al cierre diario/semanal
                {isActiveClosingReward && ' (premio activo del corte)'}
              </p>
            </div>
            <input
              type="checkbox"
              aria-label="Premio proporcional"
              checked={isProportional}
              disabled={isActiveClosingReward}
              onChange={(e) => setIsProportional(e.target.checked)}
              className={`w-5 h-5 accent-emerald-600 ${isActiveClosingReward ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
            />
          </div>

          {isProportional && (
            <div className="space-y-2 pt-1 border-t border-emerald-200/80">
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'time_minutes', label: '⏱️ Minutos', defaultUnit: 'min' },
                  { id: 'money_allowance', label: '💵 Dinero', defaultUnit: '$' },
                  { id: 'proportional_unit', label: '🎟️ Unidad', defaultUnit: 'unid.' }
                ].map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setProportionalType(t.id);
                      setUnitLabel(t.defaultUnit);
                    }}
                    className={`py-1.5 px-2 rounded-squircle-sm text-[11px] font-bold border ${
                      proportionalType === t.id
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-900">
                <span>Por cada</span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  aria-label="Puntos base proporcional"
                  value={pointsPerUnitBase}
                  onChange={(e) => setPointsPerUnitBase(e.target.value)}
                  className="w-16 p-1.5 rounded-lg bg-white border border-emerald-300 text-center"
                />
                <span>pts =</span>
                <input
                  type="number"
                  min={0.01}
                  step="any"
                  aria-label="Unidades equivalentes"
                  value={unitsPerBase}
                  onChange={(e) => setUnitsPerBase(e.target.value)}
                  className="w-16 p-1.5 rounded-lg bg-white border border-emerald-300 text-center"
                />
                <input
                  type="text"
                  aria-label="Unidad proporcional"
                  value={unitLabel}
                  onChange={(e) => setUnitLabel(e.target.value)}
                  className="w-16 p-1.5 rounded-lg bg-white border border-emerald-300 text-center"
                />
              </div>
            </div>
          )}
        </div>

        {/* Premio Especial vinculado a tareas determinadas */}
        <div className="p-3 rounded-squircle-sm border-2 border-purple-200 bg-purple-50/50 space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-xs font-extrabold text-purple-900 block">
                🌟 Premio Especial (Requiere tareas determinadas)
              </label>
              <p className="text-[11px] text-purple-700">
                Solo se puede canjear si el niño completó las tareas elegidas (puede costar 0 o más puntos)
              </p>
            </div>
            <input
              type="checkbox"
              aria-label="Premio especial por tareas"
              checked={isSpecial}
              onChange={(e) => setIsSpecial(e.target.checked)}
              className="w-5 h-5 accent-purple-600 cursor-pointer"
            />
          </div>

          {isSpecial && (
            <div className="space-y-2.5 pt-1 border-t border-purple-200/80">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-purple-900">Plazo de cumplimiento:</span>
                <button
                  type="button"
                  onClick={() => setRequirementScope('daily')}
                  className={`px-2.5 py-1 rounded-squircle-sm text-[11px] font-bold border ${
                    requirementScope === 'daily'
                      ? 'bg-purple-600 text-white border-purple-700'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  En el día (Hoy)
                </button>
                <button
                  type="button"
                  onClick={() => setRequirementScope('weekly')}
                  className={`px-2.5 py-1 rounded-squircle-sm text-[11px] font-bold border ${
                    requirementScope === 'weekly'
                      ? 'bg-purple-600 text-white border-purple-700'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  En la semana
                </button>
              </div>

              <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                <span className="text-[11px] font-bold text-purple-800 block">
                  Selecciona las tareas requeridas:
                </span>
                {(data.masterTasks || []).map(mt => {
                  const checked = requiredMasterTaskIds.includes(mt.id);
                  return (
                    <label
                      key={mt.id}
                      className={`flex items-center gap-2 p-1.5 rounded-lg border text-xs cursor-pointer ${
                        checked ? 'bg-purple-100 border-purple-400 font-bold text-purple-950' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRequiredTask(mt.id)}
                        className="accent-purple-600"
                      />
                      <span>{mt.iconSvg} {mt.title}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Available for which child */}
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
            Disponible para:
          </label>
          <select
            value={availableFor}
            onChange={(e) => setAvailableFor(e.target.value)}
            className="w-full p-2.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-xs font-bold text-slate-700 focus:outline-none"
          >
            <option value="all">Disponible para todos los hijos</option>
            {data.children.map(c => (
              <option key={c.id} value={c.id}>Solo para {c.name}</option>
            ))}
          </select>
        </div>

        {saveError && (
          <div role="alert" className="p-2.5 rounded-squircle-sm bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold">
            {saveError}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-squircle-sm text-xs font-bold text-slate-500 hover:bg-slate-100"
          >
            Cancelar
          </button>
          <ChunkyButton
            variant="gold"
            size="sm"
            type="submit"
            className="text-xs font-bold"
          >
            Guardar Premio
          </ChunkyButton>
        </div>
      </form>
    </Modal>
  );
};
