import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AppIcon } from '../Common/AppIcon';
import { Lock, Unlock, Plus, Trash2, Edit2, Ticket, CheckCircle2, RotateCcw, AlertTriangle } from 'lucide-react';
import { GlassCard } from '../Common/GlassCard';
import { ChunkyButton } from '../Common/ChunkyButton';
import { ConfirmActionModal } from '../Common/ConfirmActionModal';
import { GrantCouponModal } from './GrantCouponModal';
import { formatDateDisplay, getLocalDateFromIso } from '../../utils/dateFormat';

export const RewardManager = ({ onOpenCreateReward, onEditReward, onOpenLockModal, onOpenQuickPoints }) => {
  const {
    data,
    getTodayStr,
    deleteReward,
    toggleRewardLock,
    markCouponAsUsed,
    unmarkCouponAsUsed,
    revokeCoupon,
    restoreRevokedCoupon,
    showToast
  } = useApp();

  const todayStr = getTodayStr ? getTodayStr() : getLocalDateFromIso(new Date().toISOString());

  const [filterChild, setFilterChild] = useState('all');
  const [deleteError, setDeleteError] = useState('');
  const [grantModalReward, setGrantModalReward] = useState(null);
  const [isCouponPickerOpen, setIsCouponPickerOpen] = useState(false);
  const [confirmDeleteReward, setConfirmDeleteReward] = useState(null);
  const [confirmRevokeCoupon, setConfirmRevokeCoupon] = useState(null);

  const filteredRewards = data.rewards.filter(r => {
    if (filterChild === 'all') return true;
    return r.availableFor === 'all' || r.availableFor === filterChild;
  });

  // Cartera de cupones: activos + utilizados/anulados hoy (los de días anteriores viven en Calendario → Historial de Sucesos)
  const walletCoupons = (data.coupons || []).filter(c => {
    if (filterChild !== 'all' && c.childId !== filterChild) return false;
    if (c.status === 'active') return true;
    if (c.status === 'used' && getLocalDateFromIso(c.usedAt) === todayStr) return true;
    if (c.status === 'revoked' && getLocalDateFromIso(c.revokedAt) === todayStr) return true;
    return false;
  });

  const activeCount = walletCoupons.filter(c => c.status === 'active').length;
  const usedTodayCount = walletCoupons.filter(c => c.status === 'used').length;

  const handleConfirmDeleteReward = () => {
    if (!confirmDeleteReward) return;
    setDeleteError('');
    const res = deleteReward(confirmDeleteReward.id);
    if (res && !res.ok && res.error) {
      setDeleteError(res.error);
    } else {
      showToast?.({
        message: `Premio "${confirmDeleteReward.title}" eliminado.`,
        variant: 'info'
      });
    }
    setConfirmDeleteReward(null);
  };

  const handleMarkCouponUsed = (coupon) => {
    const res = markCouponAsUsed(coupon.id);
    if (res?.ok) {
      showToast?.({
        message: `Cupón "${coupon.rewardTitle}" marcado como utilizado.`,
        variant: 'success',
        onUndo: () => unmarkCouponAsUsed(coupon.id)
      });
    }
  };

  const handleRevertCouponUsed = (coupon) => {
    const res = unmarkCouponAsUsed(coupon.id);
    if (res?.ok) {
      showToast?.({
        message: `Cupón "${coupon.rewardTitle}" devuelto a activo.`,
        variant: 'info',
        onUndo: () => markCouponAsUsed(coupon.id, {
          usedAt: res.previousUsedAt,
          usedBy: res.previousUsedBy
        })
      });
    }
  };

  const handleRevokeCoupon = (coupon, refundPoints = false) => {
    const res = revokeCoupon(coupon.id, refundPoints ? 'Eliminado con reembolso de puntos' : 'Eliminado por los padres', {
      refundPoints
    });
    if (res?.ok) {
      showToast?.({
        message: res.refundedPoints > 0
          ? `Cupón "${coupon.rewardTitle}" eliminado (+${res.refundedPoints} pts devueltos hoy).`
          : `Cupón "${coupon.rewardTitle}" eliminado sin reembolso.`,
        variant: 'warning',
        durationMs: 7000,
        onUndo: () => restoreRevokedCoupon(coupon.id, res.refundTxId)
      });
    }
    setConfirmRevokeCoupon(null);
  };

  const masterTaskMap = new Map((data.masterTasks || []).map(mt => [mt.id, mt.title]));

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-24 select-none">
      
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h2 className="text-2xl font-extrabold text-[#1E3A5F]">
            🎁 Catálogo de Recompensas
          </h2>
          <p className="text-xs font-semibold text-slate-500">
            Define premios libres, proporcionales, especiales y gestiona los cupones activos
          </p>
        </div>

        <ChunkyButton
          variant="gold"
          size="sm"
          onClick={onOpenCreateReward}
          className="text-xs font-bold"
        >
          <Plus size={15} /> Nuevo Premio
        </ChunkyButton>
      </div>

      {deleteError && (
        <div role="alert" className="p-3 rounded-squircle-md bg-rose-50 border-2 border-rose-300 text-rose-800 text-xs font-bold flex items-center gap-2">
          <AlertTriangle size={16} className="shrink-0" />
          <span>{deleteError}</span>
        </div>
      )}

      {/* Child Filter & Compact Quick Points Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">Mostrar:</span>
          <div className="flex bg-slate-100 p-1 rounded-squircle-sm border border-slate-200">
            <button
              onClick={() => setFilterChild('all')}
              className={`px-3 py-1 text-xs font-bold rounded-squircle-sm transition ${
                filterChild === 'all' ? 'bg-[#1E3A5F] text-white shadow-sm' : 'text-slate-600'
              }`}
            >
              Todos
            </button>
            {data.children.map(c => (
              <button
                key={c.id}
                onClick={() => setFilterChild(c.id)}
                className={`px-3 py-1 text-xs font-bold rounded-squircle-sm transition ${
                  filterChild === c.id ? 'bg-[#1E3A5F] text-white shadow-sm' : 'text-slate-600'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <AppIcon value={c.avatar} fallback="🧒" size={18} />
                  <span>{c.name}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsCouponPickerOpen(true)}
            className="px-2.5 py-1.5 rounded-squircle-sm bg-purple-50 border border-purple-300 text-purple-800 hover:bg-purple-100 text-[11px] font-extrabold transition flex items-center gap-1"
            aria-label="Dar Cupón (buscar premio)"
          >
            <Ticket size={13} /> Dar Cupón
          </button>

          {onOpenQuickPoints && (
            <>
              <button
                type="button"
                onClick={() => onOpenQuickPoints(true)}
                className="px-2.5 py-1.5 rounded-squircle-sm bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100 text-[11px] font-extrabold transition"
              >
                🌟 Dar Bono (puntos)
              </button>
              <button
                type="button"
                onClick={() => onOpenQuickPoints(false)}
                className="px-2.5 py-1.5 rounded-squircle-sm bg-rose-50 border border-rose-300 text-rose-800 hover:bg-rose-100 text-[11px] font-extrabold transition"
              >
                ⚠️ Sanción (puntos)
              </button>
            </>
          )}
        </div>
      </div>

      {/* Rewards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {filteredRewards.map(reward => {
          const isLocked = reward.isLocked;
          const isActiveClosingReward =
            (data.family?.pointsRule === 'daily_reset' || data.family?.pointsRule === 'weekly_reset') &&
            data.family?.autoLiquidation?.rewardId === reward.id;

          return (
            <GlassCard
              key={reward.id}
              className={`p-4 border-2 flex flex-col justify-between transition ${
                isLocked ? 'bg-red-50/50 border-red-200' : 'bg-white border-slate-200 hover:border-amber-300'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-2">
                  <span className="text-3xl p-2 rounded-squircle-sm bg-slate-100 border border-slate-200 inline-flex items-center justify-center shadow-sm">
                    <AppIcon value={reward.iconSvg} fallback="🎁" size={34} />
                  </span>

                  <span className="font-extrabold text-xs text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full border border-amber-300">
                    ⭐ {reward.pointsCost} Puntos
                  </span>
                </div>

                <h4 className="font-bold text-base text-[#1E3A5F] leading-snug">
                  {reward.title}
                </h4>

                {/* Badges for Proportional / Special */}
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {reward.isProportional && (
                    <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                      ⚖️ {reward.pointsPerUnitBase} pts = {reward.unitsPerBase} {reward.unitLabel || 'min'}
                    </span>
                  )}
                  {isActiveClosingReward && (
                    <span className="text-[10px] font-bold bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">
                      🔄 Premio de cierre activo
                    </span>
                  )}
                  {reward.isSpecial && (
                    <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
                      🌟 Especial ({reward.requirementScope === 'weekly' ? 'Semana' : 'Hoy'})
                    </span>
                  )}
                </div>

                {reward.isSpecial && reward.requiredMasterTaskIds?.length > 0 && (
                  <p className="text-[11px] text-purple-700 font-semibold mt-1">
                    Requiere: {reward.requiredMasterTaskIds.map(id => masterTaskMap.get(id) || 'Tarea').join(', ')}
                  </p>
                )}

                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-semibold mt-1">
                  <span>Asignado a:</span>
                  <span className="text-slate-600 font-bold">
                    {reward.availableFor === 'all'
                      ? 'Todos los hijos'
                      : data.children.find(c => c.id === reward.availableFor)?.name || 'Hijo'}
                  </span>
                </div>

                {isLocked && (
                  <div className="mt-3 p-2 rounded-squircle-sm bg-red-100 border border-red-200 text-xs text-red-800">
                    <p className="font-bold flex items-center gap-1">
                      <Lock size={12} /> Bloqueo Temporal Activo
                    </p>
                    <p className="text-[11px] mt-0.5">{reward.lockReason || 'Restricción parental'}</p>
                    {reward.lockUntil && (
                      <p className="text-[10px] font-bold text-red-900 mt-1">Hasta: {formatDateDisplay(reward.lockUntil)}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => isLocked ? toggleRewardLock(reward.id) : onOpenLockModal(reward)}
                    className={`px-2.5 py-1.5 rounded-squircle-sm text-xs font-bold border flex items-center gap-1 transition ${
                      isLocked
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                        : 'bg-rose-100 text-rose-800 border-rose-300 hover:bg-rose-200'
                    }`}
                  >
                    {isLocked ? (
                      <>
                        <Unlock size={13} /> [ 🔓 Desbloquear ]
                      </>
                    ) : (
                      <>
                        <Lock size={13} /> 🔒 Bloquear
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={() => !isLocked && setGrantModalReward(reward)}
                    className={`px-2.5 py-1.5 rounded-squircle-sm text-xs font-bold border flex items-center gap-1 transition ${
                      isLocked
                        ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                        : 'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100'
                    }`}
                    title={
                      isLocked
                        ? 'Premio bloqueado — desbloquéalo primero para otorgarlo como cupón'
                        : 'Asignar este premio como cupón sin gastar puntos'
                    }
                    aria-label={`Dar cupón ${reward.title}`}
                  >
                    <Ticket size={13} /> Dar Cupón
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEditReward?.(reward)}
                    className="p-1.5 rounded text-slate-400 hover:text-amber-700 hover:bg-amber-100 transition"
                    title="Editar premio"
                    aria-label={`Editar premio ${reward.title}`}
                  >
                    <Edit2 size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmDeleteReward(reward)}
                    className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Eliminar premio"
                    aria-label={`Eliminar premio ${reward.title}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Cartera de Cupones (Solo Activos + Usados/Anulados hoy; histórico completo vive en Calendario → Historial) */}
      <GlassCard className="p-5 border-2 border-purple-200 bg-purple-50/30 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-extrabold text-base text-[#1E3A5F] flex items-center gap-2">
              <Ticket size={18} className="text-purple-600" />
              <span>🎟️ Cartera de Cupones (Inmunes al Reset)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Usa "🎟️ Dar Cupón" en cualquier recompensa para otorgarlo. Aquí ves los activos y los movidos hoy (el historial completo está en Calendario → Historial de Sucesos).
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-extrabold">
              {activeCount} Activos
            </span>
            {usedTodayCount > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                {usedTodayCount} Usados hoy
              </span>
            )}
          </div>
        </div>

        <div className="space-y-2">
          {walletCoupons.length === 0 ? (
            <p className="text-xs text-slate-400 italic text-center py-2">
              No hay cupones activos ni movimientos de hoy.
            </p>
          ) : (
            walletCoupons.map(coupon => {
              const child = data.children.find(c => c.id === coupon.childId);
              const isActive = coupon.status === 'active';
              const isUsed = coupon.status === 'used';
              const isRevoked = coupon.status === 'revoked';

              return (
                <div
                  key={coupon.id}
                  data-testid={`coupon-card-${coupon.id}`}
                  className={`p-3 rounded-squircle-sm border-2 flex flex-wrap items-center justify-between gap-2 transition ${
                    isUsed
                      ? 'bg-emerald-50/90 border-emerald-300'
                      : isRevoked
                      ? 'bg-rose-50/70 border-rose-200 opacity-85'
                      : 'bg-white border-purple-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <AppIcon value={coupon.iconSvg} fallback="🎟️" size={28} />
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h5 className={`font-bold text-sm ${isRevoked ? 'text-rose-800 line-through' : 'text-[#1E3A5F]'}`}>
                          {coupon.rewardTitle}
                        </h5>
                        {isUsed && (
                          <span className="text-[10px] font-extrabold bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full">
                            ✔️ Utilizado
                          </span>
                        )}
                        {isRevoked && (
                          <span className="text-[10px] font-extrabold bg-rose-200 text-rose-900 px-2 py-0.5 rounded-full">
                            ✕ Eliminado hoy{coupon.refundedPoints > 0 ? ` (+${coupon.refundedPoints} pts)` : ''}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 font-semibold flex items-center gap-1 flex-wrap">
                        <AppIcon value={child?.avatar} fallback="🧒" size={14} />
                        <span>{child?.name} • Emitido: {formatDateDisplay(coupon.issuedDate)} •{' '}
                        {coupon.origin === 'auto_liquidation'
                          ? `Auto-canje (${coupon.pointsSpent} pts)`
                          : coupon.origin === 'parent_gift'
                          ? `Otorgado por ${coupon.issuedBy}`
                          : `Canjeado (${coupon.pointsSpent} pts)`}</span>
                      </p>
                      {coupon.lockedUntil && isActive && (
                        <p className="text-[10px] font-bold text-amber-700">
                          ⏳ En espera por bloqueo hasta: {formatDateDisplay(coupon.lockedUntil)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isActive && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleMarkCouponUsed(coupon)}
                          className="px-2.5 py-1.5 rounded-squircle-sm bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 flex items-center gap-1"
                        >
                          <CheckCircle2 size={13} /> Marcar Utilizado
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRevokeCoupon(coupon)}
                          className="px-2.5 py-1.5 rounded-squircle-sm bg-rose-100 text-rose-700 text-xs font-bold hover:bg-rose-200 flex items-center gap-1"
                        >
                          <Trash2 size={13} /> Eliminar Cupón
                        </button>
                      </>
                    )}

                    {isUsed && (
                      <button
                        type="button"
                        onClick={() => handleRevertCouponUsed(coupon)}
                        className="px-2.5 py-1.5 rounded-squircle-sm bg-white border-2 border-emerald-400 text-emerald-800 text-xs font-bold hover:bg-emerald-100 flex items-center gap-1"
                      >
                        <RotateCcw size={13} /> Revertir
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </GlassCard>

      {/* Modal para otorgar cupón desde la tarjeta de recompensa o desde el selector con búsqueda */}
      <GrantCouponModal
        isOpen={Boolean(grantModalReward) || isCouponPickerOpen}
        onClose={() => {
          setGrantModalReward(null);
          setIsCouponPickerOpen(false);
        }}
        reward={grantModalReward}
        onGranted={(coupon, childId) => {
          const childName = data.children.find(c => c.id === childId)?.name || 'el niño';
          showToast?.({
            message: `Cupón "${coupon.rewardTitle}" entregado a ${childName}.`,
            variant: 'success',
            onUndo: () => revokeCoupon(coupon.id, 'Entrega deshecha por los padres', { refundPoints: false })
          });
        }}
      />

      {/* Confirmación para eliminar premio */}
      <ConfirmActionModal
        isOpen={Boolean(confirmDeleteReward)}
        onClose={() => setConfirmDeleteReward(null)}
        title="🗑️ ¿Eliminar premio del catálogo?"
        description={
          confirmDeleteReward
            ? `Se eliminará "${confirmDeleteReward.title}". Los cupones ya emitidos de este premio permanecerán intactos en la cartera.`
            : ''
        }
        confirmLabel="Sí, eliminar premio"
        confirmVariant="coral"
        onConfirm={handleConfirmDeleteReward}
      />

      {/* Confirmación para eliminar cupón (con opción explícita de reembolso cuando tuvo costo en puntos) */}
      <ConfirmActionModal
        isOpen={Boolean(confirmRevokeCoupon)}
        onClose={() => setConfirmRevokeCoupon(null)}
        title="🎟️ ¿Eliminar este cupón?"
        description={
          confirmRevokeCoupon
            ? (confirmRevokeCoupon.pointsSpent || 0) > 0
              ? `El cupón "${confirmRevokeCoupon.rewardTitle}" costó ${confirmRevokeCoupon.pointsSpent} pts. Por defecto al eliminarlo NO se devuelven los puntos (ej. sanción). ¿Qué deseas hacer?`
              : `El cupón "${confirmRevokeCoupon.rewardTitle}" fue otorgado sin gastar puntos. ¿Confirmas eliminarlo?`
            : ''
        }
        confirmLabel="Eliminar sin reembolsar"
        confirmVariant="coral"
        secondaryLabel={
          confirmRevokeCoupon && (confirmRevokeCoupon.pointsSpent || 0) > 0
            ? `Eliminar y devolver +${confirmRevokeCoupon.pointsSpent} pts`
            : null
        }
        secondaryVariant="green"
        onConfirm={() => confirmRevokeCoupon && handleRevokeCoupon(confirmRevokeCoupon, false)}
        onSecondary={() => confirmRevokeCoupon && handleRevokeCoupon(confirmRevokeCoupon, true)}
      />

    </div>
  );
};
