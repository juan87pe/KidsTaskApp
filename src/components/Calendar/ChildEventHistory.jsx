import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { AppIcon } from '../Common/AppIcon';
import { GlassCard } from '../Common/GlassCard';
import { CheckCircle2, Star, AlertTriangle, Gift, Ticket, Clock, XCircle } from 'lucide-react';
import { formatDateDisplay, getLocalDateFromIso } from '../../utils/dateFormat';

const FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'task', label: 'Tareas' },
  { id: 'bonus', label: 'Bonos' },
  { id: 'penalty', label: 'Sanciones' },
  { id: 'redemption', label: 'Canjes' },
  { id: 'coupon', label: 'Cupones' }
];

const formatDateTime = (dateStr, isoStr) => {
  if (isoStr) {
    const d = new Date(isoStr);
    if (!Number.isNaN(d.getTime())) {
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      return `${formatDateDisplay(dateStr || getLocalDateFromIso(isoStr))} • ${hh}:${mm}`;
    }
  }
  return formatDateDisplay(dateStr) || '—';
};

export const ChildEventHistory = ({ childId, selectedDate = '' }) => {
  const { data } = useApp();
  const [filterType, setFilterType] = useState('all');

  const child = data.children.find(c => c.id === childId) || data.children[0];

  const events = useMemo(() => {
    const list = [];

    // 1. Tareas históricas de calendarHistory
    Object.entries(data.calendarHistory || {}).forEach(([dateStr, byChild]) => {
      const entry = byChild?.[childId];
      if (!entry) return;
      (entry.tasks || []).forEach(task => {
        const statusLabel =
          task.status === 'approved'
            ? 'Aprobada'
            : task.status === 'unreviewed'
            ? 'Sin revisar'
            : task.status === 'incomplete_revoked'
            ? 'Mal realizada / Revocada'
            : 'Omitida';

        list.push({
          id: `evt-hist-task-${dateStr}-${task.id}`,
          category: 'task',
          date: dateStr,
          sortKey: `${dateStr}T12:00:00`,
          title: task.title,
          subtitle: `${statusLabel}${task.approvedBy ? ` • ${task.approvedBy}` : ''}${task.isRetroactivelyModified ? ' • Modificado' : ''}`,
          pointsBadge: task.status === 'approved' ? `+${task.points} pts` : `${task.points} pts`,
          tone:
            task.status === 'approved'
              ? 'emerald'
              : task.status === 'unreviewed'
              ? 'amber'
              : 'rose',
          timeLabel: task.completedAt ? `${formatDateDisplay(dateStr)} • ${task.completedAt}` : formatDateDisplay(dateStr)
        });
      });
    });

    // 2. Tareas vivas de hoy (aprobadas, solicitadas o revocadas)
    (data.todayAssignments || [])
      .filter(a => a.childId === childId && a.status !== 'pending')
      .forEach(a => {
        const statusLabel =
          a.status === 'approved'
            ? 'Aprobada hoy'
            : a.status === 'requested'
            ? 'Solicitada (por revisar)'
            : 'Mal realizada / Revocada';
        list.push({
          id: `evt-today-task-${a.id}`,
          category: 'task',
          date: a.date || '',
          sortKey: `${a.date || '9999-99-99'}T23:59:00`,
          title: a.title,
          subtitle: `${statusLabel}${a.approvedBy ? ` • ${a.approvedBy}` : ''}`,
          pointsBadge: a.status === 'approved' ? `+${a.points} pts` : `${a.points} pts`,
          tone: a.status === 'approved' ? 'emerald' : a.status === 'requested' ? 'amber' : 'rose',
          timeLabel: a.completedAt ? `${formatDateDisplay(a.date)} • ${a.completedAt}` : formatDateDisplay(a.date)
        });
      });

    // 3. Transacciones del ledger: bonos, sanciones, canjes y reembolsos
    (data.transactions || [])
      .filter(tx => tx.childId === childId)
      .forEach(tx => {
        if (tx.type === 'bonus') {
          list.push({
            id: `evt-tx-${tx.id}`,
            category: 'bonus',
            date: tx.date,
            sortKey: tx.timestamp || `${tx.date}T12:00:00`,
            title: tx.reason || 'Bono rápido',
            subtitle: `Bono${tx.actor ? ` • ${tx.actor}` : ''}${tx.isReversed ? ' • Anulado' : ''}`,
            pointsBadge: `+${Math.abs(tx.points)} pts`,
            tone: tx.isReversed ? 'slate' : 'amber',
            timeLabel: formatDateTime(tx.date, tx.timestamp)
          });
        } else if (tx.type === 'penalty') {
          list.push({
            id: `evt-tx-${tx.id}`,
            category: 'penalty',
            date: tx.date,
            sortKey: tx.timestamp || `${tx.date}T12:00:00`,
            title: tx.reason || 'Sanción disciplinaria',
            subtitle: `Sanción${tx.actor ? ` • ${tx.actor}` : ''}${tx.isReversed ? ' • Anulada' : ''}`,
            pointsBadge: `${tx.points} pts`,
            tone: tx.isReversed ? 'slate' : 'rose',
            timeLabel: formatDateTime(tx.date, tx.timestamp)
          });
        } else if (tx.type === 'reward_redemption' || tx.type === 'refund_reversal') {
          const isRefund = tx.type === 'refund_reversal';
          list.push({
            id: `evt-tx-${tx.id}`,
            category: 'redemption',
            date: tx.date,
            sortKey: tx.timestamp || `${tx.date}T12:00:00`,
            title: tx.reason || (isRefund ? 'Reembolso de canje' : 'Canje de premio'),
            subtitle: `${isRefund ? 'Reembolso' : 'Canje'}${tx.actor ? ` • ${tx.actor}` : ''}${tx.isReversed ? ' • Revertido' : ''}`,
            pointsBadge: `${tx.points > 0 ? '+' : ''}${tx.points} pts`,
            tone: tx.isReversed ? 'slate' : isRefund ? 'sky' : 'purple',
            timeLabel: formatDateTime(tx.date, tx.timestamp)
          });
        }
      });

    // 4. Cupones (emitidos, utilizados y eliminados)
    (data.coupons || [])
      .filter(c => c.childId === childId)
      .forEach(c => {
        const originLabel =
          c.origin === 'auto_liquidation'
            ? 'Auto-canje al cierre'
            : c.origin === 'parent_gift'
            ? `Otorgado por ${c.issuedBy}`
            : `Canjeado (${c.pointsSpent} pts)`;

        list.push({
          id: `evt-cpn-issued-${c.id}`,
          category: 'coupon',
          date: c.issuedDate,
          sortKey: c.issuedAt || `${c.issuedDate}T12:00:00`,
          title: `Cupón emitido: ${c.rewardTitle}`,
          subtitle: originLabel,
          pointsBadge: c.status === 'active' ? 'Activo' : c.status === 'used' ? 'Usado' : 'Eliminado',
          tone: 'purple',
          iconEmoji: c.iconSvg || '🎟️',
          timeLabel: formatDateTime(c.issuedDate, c.issuedAt)
        });

        if (c.status === 'used' && c.usedAt) {
          const usedDate = getLocalDateFromIso(c.usedAt);
          list.push({
            id: `evt-cpn-used-${c.id}`,
            category: 'coupon',
            date: usedDate,
            sortKey: c.usedAt,
            title: `Cupón utilizado: ${c.rewardTitle}`,
            subtitle: `Marcado por ${c.usedBy || 'Papás'}`,
            pointsBadge: '✔️ Utilizado',
            tone: 'emerald',
            iconEmoji: c.iconSvg || '🎟️',
            timeLabel: formatDateTime(usedDate, c.usedAt)
          });
        }

        if (c.status === 'revoked' && c.revokedAt) {
          const revokedDate = getLocalDateFromIso(c.revokedAt);
          list.push({
            id: `evt-cpn-revoked-${c.id}`,
            category: 'coupon',
            date: revokedDate,
            sortKey: c.revokedAt,
            title: `Cupón eliminado: ${c.rewardTitle}`,
            subtitle: `${c.revocationReason || 'Eliminado por los padres'}${c.revokedBy ? ` • ${c.revokedBy}` : ''}`,
            pointsBadge: c.refundedPoints > 0 ? `+${c.refundedPoints} pts devueltos` : '✕ Eliminado',
            tone: 'rose',
            iconEmoji: c.iconSvg || '🎟️',
            timeLabel: formatDateTime(revokedDate, c.revokedAt)
          });
        }
      });

    const dateFiltered = selectedDate
      ? list.filter(e => e.date === selectedDate)
      : list;

    return dateFiltered.sort((a, b) => (b.sortKey || '').localeCompare(a.sortKey || ''));
  }, [data, childId, selectedDate]);

  const filteredEvents =
    filterType === 'all' ? events : events.filter(e => e.category === filterType);

  const toneCard = {
    emerald: 'bg-emerald-50/50 border-emerald-200',
    amber: 'bg-amber-50/50 border-amber-200',
    rose: 'bg-rose-50/50 border-rose-200',
    purple: 'bg-purple-50/50 border-purple-200',
    sky: 'bg-sky-50/50 border-sky-200',
    slate: 'bg-slate-50 border-slate-200 opacity-75'
  };

  const toneBadge = {
    emerald: 'bg-emerald-100 text-emerald-800',
    amber: 'bg-amber-100 text-amber-800',
    rose: 'bg-rose-100 text-rose-800',
    purple: 'bg-purple-100 text-purple-800',
    sky: 'bg-sky-100 text-sky-800',
    slate: 'bg-slate-200 text-slate-600'
  };

  const renderIcon = (evt) => {
    if (evt.iconEmoji) return <AppIcon value={evt.iconEmoji} fallback="🎟️" size={24} />;
    if (evt.category === 'bonus') return <Star size={18} className="text-amber-500 shrink-0" />;
    if (evt.category === 'penalty') return <AlertTriangle size={18} className="text-rose-500 shrink-0" />;
    if (evt.category === 'redemption') return <Gift size={18} className="text-purple-600 shrink-0" />;
    if (evt.category === 'coupon') return <Ticket size={18} className="text-purple-600 shrink-0" />;
    if (evt.tone === 'emerald') return <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />;
    if (evt.tone === 'amber') return <Clock size={18} className="text-amber-500 shrink-0" />;
    return <XCircle size={18} className="text-rose-500 shrink-0" />;
  };

  return (
    <GlassCard className="p-5 border-2 border-slate-200 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase">
            Línea de Tiempo Unificada
          </span>
          <h3 className="text-xl font-extrabold text-[#1E3A5F] flex items-center gap-1.5 flex-wrap">
            <span>📜 Historial de Sucesos —</span>
            <AppIcon value={child?.avatar} fallback="🧒" size={24} />
            <span>{child?.name}{selectedDate ? ` (${formatDateDisplay(selectedDate)})` : ''}</span>
          </h3>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-extrabold">
          {filteredEvents.length} registros
        </span>
      </div>

      {/* Filtros por categoría */}
      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map(f => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilterType(f.id)}
            className={`px-3 py-1.5 rounded-squircle-sm text-xs font-bold border transition ${
              filterType === f.id
                ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Lista cronológica */}
      <div className="space-y-2">
        {filteredEvents.length === 0 ? (
          <p className="text-xs text-slate-400 italic text-center py-4">
            No hay sucesos registrados{selectedDate ? ` el ${formatDateDisplay(selectedDate)}` : ''} en esta categoría para {child?.name}.
          </p>
        ) : (
          filteredEvents.map(evt => (
            <div
              key={evt.id}
              className={`p-3 rounded-squircle-sm border-2 flex items-center justify-between gap-3 ${
                toneCard[evt.tone] || toneCard.slate
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {renderIcon(evt)}
                <div className="min-w-0">
                  <h5 className="font-bold text-sm text-[#1E3A5F] truncate">{evt.title}</h5>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {evt.subtitle} • {evt.timeLabel}
                  </p>
                </div>
              </div>

              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold shrink-0 ${toneBadge[evt.tone] || toneBadge.slate}`}>
                {evt.pointsBadge}
              </span>
            </div>
          ))
        )}
      </div>
    </GlassCard>
  );
};
