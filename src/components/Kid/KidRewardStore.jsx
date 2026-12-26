import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Gift, Lock, Star, Clock, Ticket, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { GlassCard } from '../Common/GlassCard';
import { ChunkyButton } from '../Common/ChunkyButton';
import { ConfirmActionModal } from '../Common/ConfirmActionModal';
import { formatDateDisplay } from '../../utils/dateFormat';

export const KidRewardStore = () => {
  const {
    data,
    activeChild,
    getReservedPointsForChild,
    getAvailablePointsForChild,
    getPendingMandatoryTasks,
    getSpecialRewardEligibility,
    requestRewardRedemption
  } = useApp();

  const [storeFeedback, setStoreFeedback] = useState('');
  const [confirmReward, setConfirmReward] = useState(null);

  const myRewards = data.rewards.filter(r =>
    r.availableFor === 'all' || r.availableFor === activeChild.id
  );

  const pendingRequests = data.pendingRedemptions.filter(r => r.childId === activeChild.id);
  const reservedPoints = getReservedPointsForChild(activeChild.id);
  const availablePoints = getAvailablePointsForChild(activeChild.id);
  const pendingMandatory = getPendingMandatoryTasks(activeChild.id);
  const hasPendingMandatory = pendingMandatory.length > 0;

  const myCoupons = (data.coupons || []).filter(c => c.childId === activeChild.id);
  const myActiveCoupons = myCoupons.filter(c => c.status === 'active');

  const handleRequestRedemption = (rewardId) => {
    setStoreFeedback('');
    const res = requestRewardRedemption(rewardId);
    if (res && !res.ok && res.error) {
      setStoreFeedback(res.error);
    }
  };

  return (
    <div className="space-y-5 max-w-md mx-auto pb-24 select-none">
      
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-xl">
            🎁
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#1E3A5F]">
              Tienda de Recompensas
            </h2>
            <p className="text-xs font-semibold text-slate-500">
              Canjea tus estrellas por cupones de premios reales
            </p>
          </div>
        </div>

        {/* Available & Reserved Points Badge */}
        <div className="text-right">
          <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-900 font-extrabold text-sm shadow-sm">
            <Star size={16} className="fill-amber-500 text-amber-500" />
            <span>{availablePoints} pts</span>
          </div>
          {reservedPoints > 0 && (
            <span className="text-[10px] font-bold text-amber-700 block mt-0.5">
              ({reservedPoints} pts apartados)
            </span>
          )}
        </div>
      </div>

      {/* Mandatory Tasks Blocker Banner */}
      {hasPendingMandatory && (
        <div role="alert" className="p-3.5 rounded-squircle-md bg-rose-50 border-2 border-rose-300 text-rose-900 text-xs">
          <div className="flex items-center gap-2 font-extrabold mb-1">
            <AlertTriangle size={15} className="text-rose-600 shrink-0" />
            <span>Completa tus tareas obligatorias para canjear premios:</span>
          </div>
          <ul className="pl-5 list-disc space-y-0.5 font-semibold">
            {pendingMandatory.map(t => (
              <li key={t.id}>
                {t.isRepairTask ? '🛠️ ' : '📌 '}
                {t.title}
              </li>
            ))}
          </ul>
        </div>
      )}

      {storeFeedback && (
        <div role="alert" className="p-3 rounded-squircle-md bg-amber-50 border-2 border-amber-300 text-amber-900 text-xs font-bold">
          {storeFeedback}
        </div>
      )}

      {/* Pending Redemptions Banner */}
      {pendingRequests.length > 0 && (
        <div className="p-3.5 rounded-squircle-md bg-amber-50 border-2 border-amber-300 text-amber-900 text-xs">
          <div className="flex items-center gap-2 font-bold mb-1">
            <Clock size={15} />
            <span>Premios esperando aprobación de tus papás (puntos apartados):</span>
          </div>
          <div className="space-y-1 pl-6">
            {pendingRequests.map(pr => (
              <div key={pr.id} className="font-semibold text-slate-700">
                • {pr.rewardTitle} ({pr.pointsCost} pts) - Pedido a las {pr.requestedAt}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mis Cupones Ganados (Solo Lectura - Inmunes al Reset) */}
      <GlassCard className="p-4 border-2 border-purple-200 bg-purple-50/40 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-[#1E3A5F] flex items-center gap-1.5">
            <Ticket size={16} className="text-purple-600" />
            <span>🎟️ Mis Cupones Ganados ({myActiveCoupons.length})</span>
          </h3>
          <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
            No caducan con el corte
          </span>
        </div>

        {myActiveCoupons.length === 0 ? (
          <p className="text-xs text-slate-500">
            Cuando tus papás aprueben un canje o cierre el día, tus cupones aparecerán aquí para usarlos cuando quieras.
          </p>
        ) : (
          <div className="space-y-2">
            {myActiveCoupons.map(c => (
              <div key={c.id} className="p-2.5 rounded-squircle-sm bg-white border border-purple-200 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{c.iconSvg || '🎟️'}</span>
                  <div>
                    <p className="font-bold text-xs text-[#1E3A5F]">{c.rewardTitle}</p>
                    <p className="text-[10px] text-slate-500">
                      Ganado el {formatDateDisplay(c.issuedDate)}
                      {c.lockedUntil ? ` • Disponible al terminar bloqueo` : ' • Listo para disfrutar'}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Activo
                </span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Rewards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {myRewards.map(reward => {
          const lockExpired = Boolean(
            reward.isLocked && reward.lockUntil && new Date(reward.lockUntil).getTime() <= Date.now()
          );
          const isLocked = Boolean(reward.isLocked && !lockExpired);
          const canAfford = availablePoints >= reward.pointsCost;
          const pointsNeeded = Math.max(0, reward.pointsCost - availablePoints);
          const specialCheck = getSpecialRewardEligibility(reward, activeChild.id);
          const isBlockedBySpecial = Boolean(reward.isSpecial && !specialCheck.eligible);
          const canRedeem = !isLocked && !hasPendingMandatory && !isBlockedBySpecial && canAfford;

          let countdownText = reward.lockDuration || '2 días';
          if (isLocked) {
            if (!reward.lockUntil || reward.lockDuration === 'Indefinido') {
              countdownText = 'Indefinido';
            } else {
              const diffMs = new Date(reward.lockUntil).getTime() - Date.now();
              const diffDays = Math.ceil(diffMs / 86400000);
              if (diffDays > 1) countdownText = `${diffDays} días`;
              else if (diffDays === 1) countdownText = '1 día';
              else {
                const diffHours = Math.max(1, Math.ceil(diffMs / 3600000));
                countdownText = `${diffHours} horas`;
              }
            }
          }

          return (
            <GlassCard
              key={reward.id}
              className={`relative overflow-hidden flex flex-col justify-between p-4 border-2 transition ${
                isLocked
                  ? 'bg-slate-100/90 border-slate-300 opacity-80'
                  : canRedeem
                  ? 'bg-white border-amber-200 hover:border-amber-400 shadow-md'
                  : 'bg-slate-50/60 border-slate-200'
              }`}
            >
              {/* Top of Card */}
              <div>
                <div className="flex items-start justify-between mb-2">
                  <span className="text-3xl p-2 rounded-squircle-sm bg-white border border-slate-100 shadow-sm inline-block">
                    {reward.iconSvg || '🎁'}
                  </span>
                  
                  {isLocked ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                      🔒 Bloqueado por tus papás
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 font-extrabold text-sm text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                      ⭐ {reward.pointsCost}
                    </span>
                  )}
                </div>

                <h4 className="font-bold text-base text-[#1E3A5F] leading-snug">
                  {reward.title}
                </h4>

                {/* Special Reward Required Tasks Checklist */}
                {reward.isSpecial && specialCheck.requiredTasksStatus.length > 0 && (
                  <div className="mt-2 p-2 rounded-squircle-sm bg-purple-50 border border-purple-200 text-[11px] space-y-1">
                    <p className="font-extrabold text-purple-900">
                      🌟 Especial ({specialCheck.scope === 'weekly' ? 'Tareas de la semana' : 'Tareas de hoy'}):
                    </p>
                    {specialCheck.requiredTasksStatus.map(rt => (
                      <div key={rt.id} className={`flex items-center gap-1 font-semibold ${rt.completed ? 'text-emerald-700' : 'text-purple-800'}`}>
                        <span>{rt.completed ? '✅' : '⬜'}</span>
                        <span>{rt.title}</span>
                      </div>
                    ))}
                  </div>
                )}

                {isLocked && (
                  <div className="mt-2 p-2 rounded-squircle-sm bg-red-50 border border-red-200 text-[11px] text-red-700">
                    <p className="font-bold">🔒 Restringido por papás:</p>
                    <p className="text-[10px] mt-0.5">{reward.lockReason || 'Bloqueo temporal'}</p>
                    <p className="text-[10px] font-bold mt-1">
                      Disponible en: {countdownText}
                    </p>
                  </div>
                )}

                {!isLocked && !canAfford && (
                  <p className="text-[11px] font-bold text-slate-400 mt-2">
                    Te faltan <span className="text-amber-600">{pointsNeeded} estrellas</span> ⭐
                  </p>
                )}
              </div>

              {/* Action Button */}
              <div className="mt-4">
                {isLocked ? (
                  <button
                    disabled
                    className="w-full py-2 text-xs font-bold text-slate-400 bg-slate-200 rounded-squircle-sm cursor-not-allowed"
                  >
                    No disponible ahora 🔒
                  </button>
                ) : (
                  <ChunkyButton
                    variant={canRedeem ? 'gold' : 'gray'}
                    size="sm"
                    disabled={!canRedeem}
                    onClick={() => canRedeem && setConfirmReward(reward)}
                    className="w-full text-xs font-bold"
                  >
                    {hasPendingMandatory
                      ? 'Completa tareas obligatorias 📌'
                      : isBlockedBySpecial
                      ? 'Faltan tareas requeridas 🌟'
                      : canAfford
                      ? '¡Canjear Ahora! 🎁'
                      : `Faltan ${pointsNeeded} pts`}
                  </ChunkyButton>
                )}
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Confirmación amigable antes de apartar puntos para pedir un cupón */}
      <ConfirmActionModal
        isOpen={Boolean(confirmReward)}
        onClose={() => setConfirmReward(null)}
        title="🎁 ¿Pedir este cupón?"
        description={
          confirmReward
            ? `Se apartarán ${confirmReward.pointsCost} estrellas para pedir "${confirmReward.title}". Tus papás lo revisarán para darte el cupón.`
            : ''
        }
        confirmLabel="Sí, pedir cupón"
        confirmVariant="gold"
        cancelLabel="Cancelar"
        onConfirm={() => {
          if (confirmReward) handleRequestRedemption(confirmReward.id);
          setConfirmReward(null);
        }}
      />

    </div>
  );
};
