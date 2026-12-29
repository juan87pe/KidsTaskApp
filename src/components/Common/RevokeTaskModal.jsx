import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { ChunkyButton } from './ChunkyButton';
import { AlertTriangle, Wrench, Ticket, MinusCircle, FileText, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateDisplay } from '../../utils/dateFormat';
import { getIconLabel } from '../../assets/iconBank';

export const RevokeTaskModal = ({
  isOpen,
  onClose,
  scope = 'history',
  dateStr,
  childId,
  task
}) => {
  const { data, getAvailablePointsForChild, revokeApprovedTask } = useApp();

  const [resolution, setResolution] = useState('no_penalty');
  const [repairMode, setRepairMode] = useState('same'); // 'same' | 'master' | 'custom'
  const [selectedMasterId, setSelectedMasterId] = useState('');
  const [customRepairTitle, setCustomRepairTitle] = useState('');
  const [selectedCouponId, setSelectedCouponId] = useState('');
  const [reason, setReason] = useState('Tarea mal realizada o incompleta');
  const [errorMsg, setErrorMsg] = useState('');

  const child = data.children.find(c => c.id === childId);
  const availablePoints = childId ? getAvailablePointsForChild(childId) : 0;
  const activeCoupons = (data.coupons || []).filter(
    c => c.childId === childId && c.status === 'active'
  );
  const taskPoints = Number(task?.points) || 0;
  const canDeductPoints = availablePoints >= taskPoints;

  useEffect(() => {
    if (isOpen && task) {
      setResolution('no_penalty');
      setRepairMode('same');
      setSelectedMasterId(data.masterTasks?.[0]?.id || '');
      setCustomRepairTitle('');
      setSelectedCouponId(activeCoupons[0]?.id || '');
      setReason('Tarea mal realizada o incompleta');
      setErrorMsg('');
    }
  }, [isOpen, task?.id]);

  if (!isOpen || !task) return null;

  const isApprovedByError = resolution === 'approved_by_error';

  const handleConfirm = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (isApprovedByError) {
      const res = revokeApprovedTask({
        scope,
        dateStr,
        childId,
        taskId: task.id,
        resolution: 'approved_by_error',
        reason: reason.trim() === 'Tarea mal realizada o incompleta' || !reason.trim()
          ? 'Aprobada por error'
          : reason.trim()
      });

      if (!res?.ok) {
        setErrorMsg(res?.error || 'No se pudo deshacer la aprobación.');
        return;
      }

      onClose();
      return;
    }

    let repairTaskTitle = `Reparar: ${task.title}`;
    let repairMasterTaskId = null;

    if (resolution === 'repair_task') {
      if (repairMode === 'master' && selectedMasterId) {
        const mt = (data.masterTasks || []).find(m => m.id === selectedMasterId);
        repairTaskTitle = mt ? `Reparar: ${mt.title}` : repairTaskTitle;
        repairMasterTaskId = mt?.id || null;
      } else if (repairMode === 'custom') {
        if (!customRepairTitle.trim()) {
          setErrorMsg('Escribe el nombre de la tarea de reparación.');
          return;
        }
        repairTaskTitle = customRepairTitle.trim();
      }
    }

    const res = revokeApprovedTask({
      scope,
      dateStr,
      childId,
      taskId: task.id,
      resolution,
      repairTaskTitle,
      repairMasterTaskId,
      couponIdToRevoke: resolution === 'revoke_coupon' ? selectedCouponId : null,
      reason: reason.trim() || 'Tarea mal realizada o incompleta'
    });

    if (!res?.ok) {
      setErrorMsg(res?.error || 'No se pudo completar la acción.');
      return;
    }

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="🔄 Modificar Tarea Aprobada"
      subtitle={`${child?.name || 'Niño'} • "${task.title}" (${taskPoints} pts) — ${formatDateDisplay(dateStr)}`}
    >
      <form onSubmit={handleConfirm} className="space-y-4">
        {/* Camino A: Aprobada por error */}
        <div className="space-y-1.5">
          <label className="block text-xs font-extrabold text-[#1E3A5F] uppercase">
            A) Error al aprobar:
          </label>
          <button
            type="button"
            onClick={() => {
              setResolution('approved_by_error');
              setReason('Aprobada por error');
              setErrorMsg('');
            }}
            className={`w-full p-3 rounded-squircle-sm border-2 text-left transition flex items-start gap-2.5 ${
              isApprovedByError
                ? 'border-amber-500 bg-amber-50 text-[#1E3A5F]'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-amber-50/40'
            }`}
          >
            <RotateCcw size={16} className="text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-extrabold block">Fue aprobada por error (Deshacer aprobación)</span>
              <span className="text-[11px] text-slate-500">
                {scope === 'today'
                  ? 'La devuelve a pendiente para que el niño pueda realizarla, sin marcarla como mal realizada ni incompleta.'
                  : 'La devuelve a no realizada sin marcarla como mal realizada ni incompleta.'}
              </span>
            </div>
          </button>

          {isApprovedByError && !canDeductPoints && (
            <p className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-squircle-sm px-2.5 py-1.5 flex items-start gap-1.5">
              <AlertTriangle size={13} className="shrink-0 mt-0.5 text-amber-600" />
              <span>
                El saldo actual de {child?.name || 'el niño'} ({availablePoints} pts) es menor que {taskPoints} pts; su saldo quedará en 0 pts (sin saldo negativo).
              </span>
            </p>
          )}
        </div>

        {/* Camino B: Tarea mal realizada o incompleta (4 opciones) */}
        <div className="space-y-2 pt-2 border-t border-slate-200">
          <div>
            <label className="block text-xs font-extrabold text-rose-800 uppercase">
              B) ⚠️ Reportar Tarea Mal Realizada o Incompleta:
            </label>
            <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
              En estas 4 opciones quedará registrado en el historial que esta tarea estuvo mal realizada o incompleta.
            </p>
          </div>

          {/* Opción 1: Tarea de Reparación */}
          <button
            type="button"
            onClick={() => {
              setResolution('repair_task');
              setErrorMsg('');
            }}
            className={`w-full p-3 rounded-squircle-sm border-2 text-left transition flex items-start gap-2.5 ${
              resolution === 'repair_task'
                ? 'border-sky-500 bg-sky-50 text-[#1E3A5F]'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Wrench size={16} className="text-sky-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-extrabold block">1. Asignar Tarea de Reparación (0 pts, Obligatoria)</span>
              <span className="text-[11px] text-slate-500">
                Crea una tarea obligatoria sin puntos (la misma u otra) que bloquea canjes hasta completarse.
              </span>
            </div>
          </button>

          {resolution === 'repair_task' && (
            <div className="ml-4 p-3 rounded-squircle-sm bg-sky-50/70 border border-sky-200 space-y-2 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'same', label: 'La misma tarea' },
                  { id: 'master', label: 'Elegir otra del catálogo' },
                  { id: 'custom', label: 'Escribir otra tarea' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRepairMode(opt.id)}
                    className={`px-2.5 py-1 rounded-squircle-sm text-[11px] font-bold border ${
                      repairMode === opt.id
                        ? 'bg-sky-600 text-white border-sky-700'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {repairMode === 'same' && (
                <p className="text-[11px] text-sky-900 font-semibold">
                  Se asignará: <strong>Reparar: {task.title}</strong> (0 pts • Obligatoria)
                </p>
              )}

              {repairMode === 'master' && (
                <select
                  aria-label="Seleccionar tarea de reparación"
                  value={selectedMasterId}
                  onChange={(e) => setSelectedMasterId(e.target.value)}
                  className="w-full p-2 rounded-squircle-sm bg-white border border-sky-300 text-xs font-bold text-[#1E3A5F]"
                >
                  {(data.masterTasks || []).map(mt => (
                    <option key={mt.id} value={mt.id}>
                      {getIconLabel(mt.iconSvg, '🎯')} {mt.title}
                    </option>
                  ))}
                </select>
              )}

              {repairMode === 'custom' && (
                <input
                  type="text"
                  aria-label="Nombre de tarea de reparación"
                  value={customRepairTitle}
                  onChange={(e) => setCustomRepairTitle(e.target.value)}
                  placeholder="Ej. Volver a ordenar el escritorio completo"
                  className="w-full p-2 rounded-squircle-sm bg-white border border-sky-300 text-xs font-semibold text-[#1E3A5F]"
                />
              )}
            </div>
          )}

          {/* Opción 2: Eliminar Cupón no utilizado */}
          <button
            type="button"
            disabled={activeCoupons.length === 0}
            onClick={() => {
              setResolution('revoke_coupon');
              setSelectedCouponId(activeCoupons[0]?.id || '');
              setErrorMsg('');
            }}
            className={`w-full p-3 rounded-squircle-sm border-2 text-left transition flex items-start gap-2.5 ${
              activeCoupons.length === 0
                ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                : resolution === 'revoke_coupon'
                ? 'border-purple-500 bg-purple-50 text-[#1E3A5F]'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Ticket size={16} className={activeCoupons.length === 0 ? 'text-slate-400 shrink-0 mt-0.5' : 'text-purple-600 shrink-0 mt-0.5'} />
            <div className="text-xs">
              <span className="font-extrabold block">2. Eliminar un Cupón aún no utilizado</span>
              <span className="text-[11px] text-slate-500">
                {activeCoupons.length > 0
                  ? `${activeCoupons.length} cupón(es) activo(s) sin cobrar disponibles para anular.`
                  : 'El niño no tiene cupones activos sin utilizar en este momento.'}
              </span>
            </div>
          </button>

          {resolution === 'revoke_coupon' && activeCoupons.length > 0 && (
            <div className="ml-4 p-3 rounded-squircle-sm bg-purple-50/70 border border-purple-200">
              <select
                aria-label="Seleccionar cupón a eliminar"
                value={selectedCouponId}
                onChange={(e) => setSelectedCouponId(e.target.value)}
                className="w-full p-2 rounded-squircle-sm bg-white border border-purple-300 text-xs font-bold text-[#1E3A5F]"
              >
                {activeCoupons.map(c => (
                  <option key={c.id} value={c.id}>
                    {getIconLabel(c.iconSvg, '🎟️')} {c.rewardTitle} (Emitido: {formatDateDisplay(c.issuedDate)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Opción 3: Descontar puntos del ciclo actual (Guarda cero saldo negativo) */}
          <button
            type="button"
            onClick={() => {
              setResolution('deduct_points');
              if (!canDeductPoints) {
                setErrorMsg(
                  `No se pueden descontar ${taskPoints} pts porque ${child?.name || 'el niño'} solo tiene ${availablePoints} pts disponibles (no se permite saldo negativo).`
                );
              } else {
                setErrorMsg('');
              }
            }}
            className={`w-full p-3 rounded-squircle-sm border-2 text-left transition flex items-start gap-2.5 ${
              resolution === 'deduct_points'
                ? canDeductPoints
                  ? 'border-rose-500 bg-rose-50 text-[#1E3A5F]'
                  : 'border-amber-500 bg-amber-50 text-amber-950'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <MinusCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-extrabold block">
                3. Descontar {taskPoints} pts del saldo actual (Disponible: {availablePoints} pts)
              </span>
              <span className="text-[11px] text-slate-500">
                {canDeductPoints
                  ? `El saldo quedará en ${availablePoints - taskPoints} pts (siempre >= 0).`
                  : `Saldo insuficiente: descontar ${taskPoints} pts generaría saldo negativo.`}
              </span>
            </div>
          </button>

          {/* Opción 4: Solo Registro Histórico */}
          <button
            type="button"
            onClick={() => {
              setResolution('no_penalty');
              setErrorMsg('');
            }}
            className={`w-full p-3 rounded-squircle-sm border-2 text-left transition flex items-start gap-2.5 ${
              resolution === 'no_penalty'
                ? 'border-[#1E3A5F] bg-slate-100 text-[#1E3A5F]'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <FileText size={16} className="text-slate-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-extrabold block">4. Solo registro histórico (Sin penalización)</span>
              <span className="text-[11px] text-slate-500">
                Marca la tarea como mal realizada/incompleta sin descontar puntos ni bloquear premios.
              </span>
            </div>
          </button>
        </div>

        {/* Motivo */}
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1 uppercase">
            Observación / Motivo:
          </label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full p-2 rounded-squircle-sm bg-white border-2 border-slate-200 text-xs font-semibold text-[#1E3A5F]"
          />
        </div>

        {errorMsg && (
          <div role="alert" className="p-2.5 rounded-squircle-sm bg-rose-50 border-2 border-rose-300 text-rose-800 text-xs font-bold flex items-start gap-2">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-squircle-sm text-xs font-bold text-slate-500 hover:bg-slate-100"
          >
            Cancelar
          </button>
          <ChunkyButton
            variant={isApprovedByError ? 'gold' : 'coral'}
            size="sm"
            type="submit"
            disabled={resolution === 'deduct_points' && !canDeductPoints}
            className="text-xs font-bold"
          >
            {isApprovedByError ? 'Deshacer Aprobación ↩️' : 'Confirmar Registro'}
          </ChunkyButton>
        </div>
      </form>
    </Modal>
  );
};
