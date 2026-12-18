import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Gift, Lock, Unlock, Plus, Trash2, Edit2, Ticket, CheckCircle2, AlertTriangle } from 'lucide-react';
import { GlassCard } from '../Common/GlassCard';
import { ChunkyButton } from '../Common/ChunkyButton';

export const RewardManager = ({ onOpenCreateReward, onEditReward, onOpenLockModal }) => {
  const {
    data,
    deleteReward,
    toggleRewardLock,
    grantCouponToChild,
    markCouponAsUsed,
    revokeCoupon
  } = useApp();

  const [filterChild, setFilterChild] = useState('all');
  const [deleteError, setDeleteError] = useState('');
  const [giftChildId, setGiftChildId] = useState(data.children?.[0]?.id || '');
  const [giftRewardId, setGiftRewardId] = useState(data.rewards?.[0]?.id || '');
  const [giftReason, setGiftReason] = useState('');
  const [giftFeedback, setGiftFeedback] = useState('');

  const filteredRewards = data.rewards.filter(r => {
    if (filterChild === 'all') return true;
    return r.availableFor === 'all' || r.availableFor === filterChild;
  });

  const filteredCoupons = (data.coupons || []).filter(c => {
    if (filterChild === 'all') return true;
    return c.childId === filterChild;
  });

  const activeCoupons = filteredCoupons.filter(c => c.status === 'active');
  const historyCoupons = filteredCoupons.filter(c => c.status !== 'active');

  const handleDeleteReward = (rewardId) => {
    setDeleteError('');
    const res = deleteReward(rewardId);
    if (res && !res.ok && res.error) {
      setDeleteError(res.error);
    }
  };

  const handleGrantCoupon = (e) => {
    e.preventDefault();
    if (!giftChildId || !giftRewardId) return;
    const res = grantCouponToChild(giftChildId, giftRewardId, giftReason.trim());
    if (res?.ok) {
      setGiftReason('');
      setGiftFeedback('¡Cupón otorgado correctamente!');
      setTimeout(() => setGiftFeedback(''), 2500);
    }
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
            Define premios libres, proporcionales, especiales y gestiona los cupones de tus hijos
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

      {/* Child Filter */}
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
              {c.avatar} {c.name}
            </button>
          ))}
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
                  <span className="text-3xl p-2 rounded-squircle-sm bg-slate-100 border border-slate-200 inline-block shadow-sm">
                    {reward.iconSvg || '🎁'}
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
                      <p className="text-[10px] font-bold text-red-900 mt-1">Hasta: {reward.lockUntil}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => isLocked ? toggleRewardLock(reward.id) : onOpenLockModal(reward)}
                  className={`px-3 py-1.5 rounded-squircle-sm text-xs font-bold border flex items-center gap-1 transition ${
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
                    onClick={() => handleDeleteReward(reward.id)}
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

      {/* Cartera de Cupones (Control Exclusivo Parental - REQ-REW-009) */}
      <GlassCard className="p-5 border-2 border-purple-200 bg-purple-50/30 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base text-[#1E3A5F] flex items-center gap-2">
              <Ticket size={18} className="text-purple-600" />
              <span>🎟️ Cartera de Cupones (Inmunes al Reset)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Solo los padres pueden otorgar, marcar como utilizados o eliminar cupones aún no cobrados
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-extrabold">
            {activeCoupons.length} Activos
          </span>
        </div>

        {/* Otorgar Cupón Directo (útil por error parental o premio especial) */}
        <form onSubmit={handleGrantCoupon} className="p-3 rounded-squircle-sm bg-white border border-purple-200 space-y-2">
          <span className="text-xs font-extrabold text-purple-900 block">
            🎁 Otorgar Cupón Directo (sin gastar puntos)
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              aria-label="Hijo para cupón"
              value={giftChildId}
              onChange={(e) => setGiftChildId(e.target.value)}
              className="p-2 rounded-squircle-sm border border-slate-200 text-xs font-bold text-[#1E3A5F]"
            >
              {data.children.map(c => (
                <option key={c.id} value={c.id}>{c.avatar} {c.name}</option>
              ))}
            </select>
            <select
              aria-label="Premio para cupón"
              value={giftRewardId}
              onChange={(e) => setGiftRewardId(e.target.value)}
              className="p-2 rounded-squircle-sm border border-slate-200 text-xs font-bold text-[#1E3A5F]"
            >
              {data.rewards.map(r => (
                <option key={r.id} value={r.id}>{r.iconSvg} {r.title}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Motivo opcional (ej. compensación)"
              value={giftReason}
              onChange={(e) => setGiftReason(e.target.value)}
              className="p-2 rounded-squircle-sm border border-slate-200 text-xs"
            />
          </div>
          <div className="flex items-center justify-between pt-1">
            {giftFeedback ? (
              <span className="text-xs font-bold text-emerald-700">{giftFeedback}</span>
            ) : <span />}
            <ChunkyButton variant="sky" size="sm" type="submit" className="text-xs font-bold">
              Entregar Cupón 🎟️
            </ChunkyButton>
          </div>
        </form>

        {/* Lista de Cupones Activos */}
        <div className="space-y-2">
          {activeCoupons.length === 0 ? (
            <p className="text-xs text-slate-400 italic text-center py-2">
              No hay cupones activos pendientes de utilizar.
            </p>
          ) : (
            activeCoupons.map(coupon => {
              const child = data.children.find(c => c.id === coupon.childId);
              return (
                <div
                  key={coupon.id}
                  className="p-3 rounded-squircle-sm bg-white border-2 border-purple-200 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{coupon.iconSvg || '🎟️'}</span>
                    <div>
                      <h5 className="font-bold text-sm text-[#1E3A5F]">
                        {coupon.rewardTitle}
                      </h5>
                      <p className="text-[11px] text-slate-500 font-semibold">
                        {child?.avatar} {child?.name} • Emitido: {coupon.issuedDate} •{' '}
                        {coupon.origin === 'auto_liquidation'
                          ? 'Auto-canje al cierre'
                          : coupon.origin === 'parent_gift'
                          ? `Otorgado por ${coupon.issuedBy}`
                          : `Canjeado (${coupon.pointsSpent} pts)`}
                      </p>
                      {coupon.lockedUntil && (
                        <p className="text-[10px] font-bold text-amber-700">
                          ⏳ En espera por bloqueo hasta: {coupon.lockedUntil}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => markCouponAsUsed(coupon.id)}
                      className="px-2.5 py-1.5 rounded-squircle-sm bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 flex items-center gap-1"
                    >
                      <CheckCircle2 size={13} /> Marcar Utilizado
                    </button>
                    <button
                      type="button"
                      onClick={() => revokeCoupon(coupon.id, 'Eliminado por los padres')}
                      className="px-2.5 py-1.5 rounded-squircle-sm bg-rose-100 text-rose-700 text-xs font-bold hover:bg-rose-200 flex items-center gap-1"
                    >
                      <Trash2 size={13} /> Eliminar Cupón
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Historial reciente de cupones usados/eliminados */}
        {historyCoupons.length > 0 && (
          <div className="pt-2 border-t border-purple-200/70 space-y-1.5">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase">
              Historial de Cupones ({historyCoupons.length})
            </span>
            {historyCoupons.slice(0, 5).map(c => {
              const child = data.children.find(ch => ch.id === c.childId);
              return (
                <div key={c.id} className="text-[11px] flex items-center justify-between bg-white/70 px-2.5 py-1.5 rounded-lg border border-slate-200">
                  <span className="font-semibold text-slate-600">
                    {c.iconSvg} {c.rewardTitle} ({child?.name})
                  </span>
                  <span className={`font-bold px-2 py-0.5 rounded-full ${c.status === 'used' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {c.status === 'used' ? '✔️ Utilizado' : '✕ Eliminado'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>

    </div>
  );
};
