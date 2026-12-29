import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AppIcon } from '../Common/AppIcon';
import { CheckCircle2, XCircle, Clock, Gift, CheckCheck, BellRing } from 'lucide-react';
import { GlassCard } from '../Common/GlassCard';
import { ChunkyButton } from '../Common/ChunkyButton';
import { ConfirmActionModal } from '../Common/ConfirmActionModal';
import { formatDateDisplay } from '../../utils/dateFormat';

export const ApprovalsHub = () => {
  const {
    data,
    getUnreviewedPastTasks,
    approveTask,
    rejectTask,
    restoreTaskToRequested,
    approveAllPendingTasks,
    approveUnreviewedPastTask,
    rejectUnreviewedPastTask,
    authorizeRedemption,
    denyRedemption,
    showToast
  } = useApp();

  const [confirmDenyRedemption, setConfirmDenyRedemption] = useState(null);

  const pendingTasks = data.todayAssignments.filter(a => a.status === 'requested');
  const pendingRedemptions = data.pendingRedemptions || [];
  const unreviewedPastTasks = getUnreviewedPastTasks();

  const handleApproveTask = (task) => {
    approveTask(task.id);
    showToast?.({
      message: `Tarea "${task.title}" aprobada (+${task.points} pts).`,
      variant: 'success',
      onUndo: () => restoreTaskToRequested(task.id)
    });
  };

  const handleRejectTask = (task) => {
    rejectTask(task.id);
    showToast?.({
      message: `Solicitud de "${task.title}" devuelta a pendiente.`,
      variant: 'warning',
      onUndo: () => restoreTaskToRequested(task.id)
    });
  };

  const handleApproveAll = () => {
    const ids = pendingTasks.map(t => t.id);
    approveAllPendingTasks();
    showToast?.({
      message: `${ids.length} tarea(s) aprobadas.`,
      variant: 'success',
      onUndo: () => restoreTaskToRequested(ids)
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-24 select-none">
      
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h2 className="text-2xl font-extrabold text-[#1E3A5F] flex items-center gap-2">
            <span>📬 Centro de Aprobaciones</span>
          </h2>
          <p className="text-xs font-semibold text-slate-500">
            Valida en 1-clic tareas de hoy, avisos pendientes de ayer y canjes de premios
          </p>
        </div>

        {pendingTasks.length > 1 && (
          <ChunkyButton
            variant="green"
            size="sm"
            onClick={handleApproveAll}
            className="text-xs font-bold whitespace-nowrap"
          >
            <CheckCheck size={16} /> Aprobar Todas ({pendingTasks.length}) 🚀
          </ChunkyButton>
        )}
      </div>

      {/* Bloque 0: Aviso Rápido de Tareas de Ayer sin Revisar (REQ-TASK-014) */}
      {unreviewedPastTasks.length > 0 && (
        <div className="space-y-3">
          <div className="p-3.5 rounded-squircle-md bg-orange-50 border-2 border-orange-300 text-orange-950">
            <div className="flex items-center gap-2 font-extrabold text-sm">
              <BellRing size={16} className="text-orange-600 shrink-0" />
              <span>
                Aviso Rápido: Quedaron {unreviewedPastTasks.length} tarea(s) de días anteriores sin revisar
              </span>
            </div>
            <p className="text-xs text-orange-800 mt-0.5">
              Tus hijos las marcaron como hechas antes del cierre. Aprueba en 1-clic para acreditar los puntos hoy o recházalas sin buscar en el calendario.
            </p>
          </div>

          <div className="space-y-2.5">
            {unreviewedPastTasks.map(({ dateStr, childId, task }) => {
              const child = data.children.find(c => c.id === childId);
              return (
                <GlassCard
                  key={`${dateStr}-${childId}-${task.id}`}
                  className="p-4 border-2 border-orange-300 bg-orange-50/40 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-2xl border-2 bg-white shadow-sm"
                      style={{ borderColor: child?.colorTheme }}
                    >
                      <AppIcon value={child?.avatar} fallback="🧒" size={28} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#1E3A5F]">{child?.name}</span>
                        <span className="text-[10px] font-bold bg-orange-200 text-orange-900 px-2 py-0.5 rounded-full">
                          Del {formatDateDisplay(dateStr)} {task.completedAt ? `(${task.completedAt})` : ''}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-[#1E3A5F] mt-0.5">{task.title}</h4>
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full mt-1">
                        ⭐ +{task.points} pts hoy
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => approveUnreviewedPastTask(dateStr, childId, task.id)}
                      className="px-3.5 py-2 rounded-squircle-sm bg-emerald-500 text-white font-bold text-xs shadow-chunky-green hover:bg-emerald-600 transition flex items-center gap-1"
                    >
                      <CheckCircle2 size={15} />
                      <span>Aprobar (+{task.points})</span>
                    </button>
                    <button
                      onClick={() => rejectUnreviewedPastTask(dateStr, childId, task.id)}
                      className="p-2 rounded-squircle-sm bg-rose-100 text-rose-700 hover:bg-rose-200 transition"
                      title="Rechazar tarea pasada"
                    >
                      <XCircle size={18} />
                    </button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}

      {/* Bloque 1: Validación de Tareas de Hoy */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-base font-extrabold text-[#1E3A5F] flex items-center gap-2">
            <Clock size={16} className="text-amber-500" />
            <span>Tareas Esperando Visto Bueno ({pendingTasks.length})</span>
          </h3>
        </div>

        {pendingTasks.length === 0 ? (
          <div className="p-6 text-center bg-white rounded-squircle-lg border-2 border-slate-200 text-slate-400 text-xs font-semibold">
            ✨ No hay tareas pendientes de validación
          </div>
        ) : (
          <div className="space-y-2.5">
            {pendingTasks.map(task => {
              const child = data.children.find(c => c.id === task.childId);

              return (
                <GlassCard
                  key={task.id}
                  className="p-4 border-2 border-amber-300 bg-amber-50/40 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-2xl border-2 bg-white shadow-sm"
                      style={{ borderColor: child?.colorTheme }}
                    >
                      <AppIcon value={child?.avatar} fallback="🧒" size={28} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#1E3A5F]">
                          {child?.name}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {task.completedAt ? `Enviada a las ${task.completedAt}` : 'Hoy'}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-[#1E3A5F] mt-0.5">
                        {task.title}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                          ⭐ +{task.points} pts
                        </span>
                        {task.isRepairTask && (
                          <span className="text-[10px] font-bold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                            🛠️ Reparación
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleApproveTask(task)}
                      className="px-3.5 py-2 rounded-squircle-sm bg-emerald-500 text-white font-bold text-xs shadow-chunky-green hover:bg-emerald-600 active:translate-y-0.5 transition flex items-center gap-1"
                    >
                      <CheckCircle2 size={15} />
                      <span>Aprobar (+{task.points})</span>
                    </button>
                    <button
                      onClick={() => handleRejectTask(task)}
                      className="p-2 rounded-squircle-sm bg-rose-100 text-rose-700 hover:bg-rose-200 transition"
                      title="Rechazar"
                    >
                      <XCircle size={18} />
                    </button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>

      {/* Bloque 2: Autorización de Canjes por Cupones */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-base font-extrabold text-[#1E3A5F] flex items-center gap-2">
            <Gift size={16} className="text-purple-500" />
            <span>Solicitudes de Canje por Cupones ({pendingRedemptions.length})</span>
          </h3>
        </div>

        {pendingRedemptions.length === 0 ? (
          <div className="p-6 text-center bg-white rounded-squircle-lg border-2 border-slate-200 text-slate-400 text-xs font-semibold">
            🎟️ No hay canjes por cupones pendientes
          </div>
        ) : (
          <div className="space-y-2.5">
            {pendingRedemptions.map(red => {
              const child = data.children.find(c => c.id === red.childId);
              const isReservedFromPrevCycle = Boolean(red.reservedFromClosedCycle);
              const hasBalance = isReservedFromPrevCycle || (child?.currentPoints || 0) >= (red.pointsCost || 0);

              return (
                <GlassCard
                  key={red.id}
                  className="p-4 border-2 border-purple-300 bg-purple-50/40 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-squircle-md bg-white border border-purple-200 flex items-center justify-center text-2xl shadow-sm">
                      <AppIcon value={red.iconSvg} fallback="🎁" size={32} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#1E3A5F] inline-flex items-center gap-1">
                          <AppIcon value={child?.avatar} fallback="🧒" size={16} />
                          <span>{child?.name}</span>
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {red.requestedAt}
                        </span>
                        {isReservedFromPrevCycle && (
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                            🔒 Apartado del {formatDateDisplay(red.requestedDate)}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-[#1E3A5F] mt-0.5">
                        {red.rewardTitle}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-extrabold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                          ⭐ -{red.pointsCost} pts
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {isReservedFromPrevCycle
                            ? 'Puntos reservados antes del cierre (entrega cupón)'
                            : `Saldo niño: ${child?.currentPoints} pts (entrega cupón)`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Redemptions Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      disabled={!hasBalance}
                      onClick={() => authorizeRedemption(red.id)}
                      className={`px-3.5 py-2 rounded-squircle-sm font-bold text-xs shadow-chunky-gold transition flex items-center gap-1 ${
                        hasBalance
                          ? 'bg-amber-400 text-amber-950 hover:bg-amber-500 active:translate-y-0.5'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                      }`}
                    >
                      <Gift size={15} />
                      <span>Autorizar Cupón 🎟️</span>
                    </button>
                    <button
                      onClick={() => setConfirmDenyRedemption(red)}
                      className="p-2 rounded-squircle-sm bg-slate-200 text-slate-600 hover:bg-slate-300 transition"
                      title={isReservedFromPrevCycle ? 'Rechazar (convertirá puntos apartados a cupón proporcional)' : 'Posponer / Denegar'}
                    >
                      <XCircle size={18} />
                    </button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmActionModal
        isOpen={Boolean(confirmDenyRedemption)}
        onClose={() => setConfirmDenyRedemption(null)}
        title="🎁 ¿Rechazar solicitud de canje?"
        description={
          confirmDenyRedemption
            ? confirmDenyRedemption.reservedFromClosedCycle
              ? `El canje "${confirmDenyRedemption.rewardTitle}" pertenece a un ciclo cerrado. Al rechazarlo, sus ${confirmDenyRedemption.pointsCost} pts apartados se convertirán automáticamente en un cupón proporcional.`
              : `Se rechazará la solicitud de "${confirmDenyRedemption.rewardTitle}" y se liberarán los ${confirmDenyRedemption.pointsCost} pts apartados del niño.`
            : ''
        }
        confirmLabel="Sí, rechazar canje"
        confirmVariant="coral"
        onConfirm={() => {
          if (confirmDenyRedemption) denyRedemption(confirmDenyRedemption.id);
          setConfirmDenyRedemption(null);
        }}
      />

    </div>
  );
};
