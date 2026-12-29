import React, { useState, useEffect } from 'react';
import { Modal } from '../Common/Modal';
import { ChunkyButton } from '../Common/ChunkyButton';
import { DollarSign, Clock, Ticket, AlertCircle } from 'lucide-react';
import { getIconLabel } from '../../assets/iconBank';

export const AutoLiquidationModal = ({
  isOpen,
  onClose,
  initialConfig = {},
  targetRule = 'daily_reset',
  currentRule = 'continuous',
  onSave,
  rewards = []
}) => {
  const proportionalRewards = rewards.filter(r => r.isProportional);

  const [rewardType, setRewardType] = useState(initialConfig?.rewardType || 'time_minutes');
  const [rewardTitle, setRewardTitle] = useState(initialConfig?.rewardTitle || 'Tablet o TV');
  const [rewardId, setRewardId] = useState(initialConfig?.rewardId || proportionalRewards[0]?.id || null);
  const [pointsPerUnitBase, setPointsPerUnitBase] = useState(initialConfig?.pointsPerUnitBase || 20);
  const [unitsPerBase, setUnitsPerBase] = useState(initialConfig?.unitsPerBase || 20);
  const [unitLabel, setUnitLabel] = useState(initialConfig?.unitLabel || 'min');
  const [conversionRate, setConversionRate] = useState(initialConfig?.conversionRate || 0.10);
  const [currencySymbol, setCurrencySymbol] = useState(initialConfig?.currencySymbol || '$');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      const type = initialConfig?.rewardType || 'time_minutes';
      setRewardType(type === 'custom_reward' ? 'time_minutes' : type);
      setRewardTitle(initialConfig?.rewardTitle || 'Tablet o TV');
      setRewardId(initialConfig?.rewardId || proportionalRewards[0]?.id || null);
      setPointsPerUnitBase(initialConfig?.pointsPerUnitBase || 20);
      setUnitsPerBase(initialConfig?.unitsPerBase || 20);
      setUnitLabel(initialConfig?.unitLabel || 'min');
      setConversionRate(initialConfig?.conversionRate || 0.10);
      setCurrencySymbol(initialConfig?.currencySymbol || '$');
    }
  }, [initialConfig, isOpen]);

  if (!isOpen) return null;

  const isDaily = targetRule === 'daily_reset';
  const isSwitchingFromContinuous = currentRule === 'continuous' || currentRule === 'cumulative';

  const handleSelectCatalogProportional = (selectedId) => {
    const found = proportionalRewards.find(r => r.id === selectedId);
    setRewardId(selectedId || null);
    if (found) {
      setRewardTitle(found.title);
      setPointsPerUnitBase(found.pointsPerUnitBase || 20);
      setUnitsPerBase(found.unitsPerBase || 20);
      setUnitLabel(found.unitLabel || 'min');
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (rewardType === 'money_allowance') {
      const rate = Number(conversionRate);
      if (!rate || rate <= 0) {
        setErrorMsg('Ingresa una tasa mayor a 0 para la conversión a dinero.');
        return;
      }
      onSave({
        enabled: true,
        rewardId: null,
        rewardType: 'money_allowance',
        rewardTitle: 'Dinero / Paga',
        pointsPerUnitBase: 1,
        unitsPerBase: rate,
        unitLabel: currencySymbol || '$',
        conversionRate: rate,
        currencySymbol: currencySymbol || '$'
      });
      return;
    }

    const basePts = Number(pointsPerUnitBase);
    const baseUnits = Number(unitsPerBase);
    if (!rewardTitle.trim()) {
      setErrorMsg('Escribe el nombre del premio proporcional (ej. Tablet o TV).');
      return;
    }
    if (!basePts || basePts <= 0 || !baseUnits || baseUnits <= 0) {
      setErrorMsg('Define una equivalencia proporcional válida mayor a 0.');
      return;
    }

    onSave({
      enabled: true,
      rewardId: rewardId || null,
      rewardType,
      rewardTitle: rewardTitle.trim(),
      pointsPerUnitBase: basePts,
      unitsPerBase: baseUnits,
      unitLabel: unitLabel.trim() || (rewardType === 'time_minutes' ? 'min' : 'unid.'),
      conversionRate: baseUnits / basePts,
      currencySymbol: '$'
    });
  };

  const samplePoints = 8;
  const sampleTimePreview =
    Number(pointsPerUnitBase) > 0 && Number(unitsPerBase) > 0
      ? Math.max(1, Math.round((samplePoints * Number(unitsPerBase)) / Number(pointsPerUnitBase)))
      : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="⚙️ Premio Proporcional Obligatorio al Cierre"
      subtitle={`Requisito obligatorio para activar el corte ${isDaily ? 'diario (23:59)' : 'semanal (domingo 23:59)'}`}
    >
      <form onSubmit={handleSave} className="space-y-4">
        
        {/* Mandatory Explanation Banner */}
        <div className="p-3 rounded-squircle-sm bg-sky-50 border-2 border-sky-200 text-xs text-sky-900 space-y-1">
          <p className="font-extrabold">
            🎟️ Ningún punto se pierde al cierre: se convierte automáticamente en un Cupón proporcional.
          </p>
          <p className="text-[11px] text-sky-800">
            Para activar el corte {isDaily ? 'diario' : 'semanal'} debes definir en qué premio proporcional (tiempo en minutos o dinero) se convertirán los puntos que el niño no alcance a canjear. Los cupones generados nunca caducan con el corte.
          </p>
          {isSwitchingFromContinuous && (
            <p className="text-[11px] font-bold text-amber-800 pt-1">
              ⚠️ Al activar este corte desde modo acumulativo, los puntos que tengan tus hijos ahora se convertirán automáticamente en un cupón de este premio.
            </p>
          )}
        </div>

        {/* Tipo de Premio Proporcional */}
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1.5 uppercase">
            Tipo de Premio Proporcional:
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setRewardType('time_minutes');
                setUnitLabel('min');
                if (!rewardTitle || rewardTitle === 'Dinero / Paga') setRewardTitle('Tablet o TV');
              }}
              className={`p-2.5 rounded-squircle-sm border-2 text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                rewardType === 'time_minutes'
                  ? 'border-sky-500 bg-sky-50 text-sky-900 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Clock size={15} className="text-sky-600" />
              <span>Tiempo (Min)</span>
            </button>

            <button
              type="button"
              onClick={() => setRewardType('money_allowance')}
              className={`p-2.5 rounded-squircle-sm border-2 text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                rewardType === 'money_allowance'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <DollarSign size={15} className="text-emerald-600" />
              <span>Dinero / Paga</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRewardType('proportional_unit');
                setUnitLabel('fichas');
                if (!rewardTitle || rewardTitle === 'Dinero / Paga') setRewardTitle('Premio proporcional');
              }}
              className={`p-2.5 rounded-squircle-sm border-2 text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                rewardType === 'proportional_unit'
                  ? 'border-purple-500 bg-purple-50 text-purple-900 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Ticket size={15} className="text-purple-600" />
              <span>Otra Unidad</span>
            </button>
          </div>
        </div>

        {/* Configuración Tiempo o Unidad Libre */}
        {(rewardType === 'time_minutes' || rewardType === 'proportional_unit') && (
          <div className="p-3.5 rounded-squircle-sm bg-sky-50/50 border border-sky-200 space-y-3">
            {proportionalRewards.length > 0 && (
              <div>
                <label className="block text-[11px] font-extrabold text-sky-900 uppercase mb-1">
                  Usar premio proporcional del catálogo (opcional):
                </label>
                <select
                  aria-label="Premio proporcional del catálogo"
                  value={rewardId || ''}
                  onChange={(e) => handleSelectCatalogProportional(e.target.value)}
                  className="w-full p-2 rounded-squircle-sm border border-sky-300 text-xs font-bold text-[#1E3A5F] bg-white"
                >
                  <option value="">Personalizado...</option>
                  {proportionalRewards.map(r => (
                    <option key={r.id} value={r.id}>
                      {getIconLabel(r.iconSvg, '🎁')} {r.title} ({r.pointsPerUnitBase} pts = {r.unitsPerBase} {r.unitLabel})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-extrabold text-sky-900 uppercase mb-1">
                Nombre del beneficio:
              </label>
              <input
                type="text"
                aria-label="Nombre del premio proporcional"
                value={rewardTitle}
                onChange={(e) => setRewardTitle(e.target.value)}
                placeholder="Ej. Tablet o Televisión"
                className="w-full p-2 rounded-squircle-sm border-2 border-slate-200 text-xs font-bold text-[#1E3A5F] bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#1E3A5F]">
              <span>Por cada</span>
              <input
                type="number"
                min={1}
                step={1}
                aria-label="Puntos base de cierre"
                value={pointsPerUnitBase}
                onChange={(e) => setPointsPerUnitBase(e.target.value)}
                className="w-16 p-2 rounded-squircle-sm border-2 border-slate-200 text-center bg-white"
              />
              <span>puntos =</span>
              <input
                type="number"
                min={0.1}
                step="any"
                aria-label="Unidades equivalentes de cierre"
                value={unitsPerBase}
                onChange={(e) => setUnitsPerBase(e.target.value)}
                className="w-16 p-2 rounded-squircle-sm border-2 border-slate-200 text-center bg-white"
              />
              <input
                type="text"
                aria-label="Etiqueta de unidad"
                value={unitLabel}
                onChange={(e) => setUnitLabel(e.target.value)}
                className="w-20 p-2 rounded-squircle-sm border-2 border-slate-200 text-center bg-white"
              />
            </div>

            <p className="text-[11px] font-semibold text-sky-800 bg-white/80 p-2 rounded-lg border border-sky-200">
              Ejemplo: si al cierre sobran <strong>{samplePoints} pts</strong> → Cupón automático de{' '}
              <strong>{sampleTimePreview} {unitLabel} de {rewardTitle || '...'}</strong>.
            </p>
          </div>
        )}

        {/* Configuración Dinero / Paga */}
        {rewardType === 'money_allowance' && (
          <div className="p-3.5 rounded-squircle-sm bg-emerald-50/50 border border-emerald-200 space-y-3">
            <label className="block text-xs font-extrabold text-emerald-900 uppercase">
              Tasa de Conversión:
            </label>

            {/* Predefined rate pills */}
            <div className="flex gap-2">
              {[
                { label: '0.05 $ por punto', val: 0.05 },
                { label: '0.10 $ por punto', val: 0.10 },
                { label: '0.25 $ por punto', val: 0.25 }
              ].map(pill => (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => setConversionRate(pill.val)}
                  className={`flex-1 py-1.5 px-2 rounded-squircle-sm text-xs font-extrabold border-2 transition ${
                    Number(conversionRate) === pill.val
                      ? 'bg-emerald-500 border-emerald-600 text-white shadow-sm'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs font-bold text-slate-600">Equivalencia exacta:</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={conversionRate}
                onChange={(e) => setConversionRate(e.target.value)}
                className="w-20 p-2 rounded-squircle-sm border-2 border-slate-200 text-xs font-bold text-[#1E3A5F] bg-white"
              />
              <span className="text-xs font-bold text-slate-600">
                {currencySymbol} por punto (ej. 40 pts = {currencySymbol}{(40 * Number(conversionRate || 0)).toFixed(2)})
              </span>
            </div>
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="p-2.5 rounded-squircle-sm bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-squircle-sm text-xs font-bold text-slate-500 hover:bg-slate-100"
          >
            Cancelar
          </button>
          <ChunkyButton
            variant="blue"
            size="sm"
            type="submit"
            className="text-xs font-bold"
          >
            Guardar Política Familiar
          </ChunkyButton>
        </div>

      </form>
    </Modal>
  );
};
