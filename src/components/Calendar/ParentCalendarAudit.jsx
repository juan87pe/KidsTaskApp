import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { AppIcon } from '../Common/AppIcon';
import { Calendar as CalendarIcon, CheckCircle2, XCircle, RefreshCw, RotateCcw, Plus, Trash2, BookOpen, Rocket, Clock, ChevronLeft, ChevronRight, ArrowRight, Lock, Unlock } from 'lucide-react';
import { GlassCard } from '../Common/GlassCard';
import { ChunkyButton } from '../Common/ChunkyButton';
import { RevokeTaskModal } from '../Common/RevokeTaskModal';
import { QuickTaskModal } from '../Parent/QuickTaskModal';
import { ConfirmActionModal } from '../Common/ConfirmActionModal';
import { ChildEventHistory } from './ChildEventHistory';
import { formatDateDisplay } from '../../utils/dateFormat';

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];
const MONTH_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export const ParentCalendarAudit = () => {
  const {
    data,
    activeChildControlId,
    setActiveChildControlId,
    selectedCalendarDate,
    setSelectedCalendarDate,
    setActiveParentTab,
    getTodayStr,
    shouldScheduleApplyOnDate,
    scheduleTaskForDate,
    removeScheduledTask,
    modifyPastTaskValidation,
    refundPastRedemption,
    undoRefundPastRedemption,
    revertPastBonusOrPenalty,
    undoRevertPastBonusOrPenalty,
    showToast
  } = useApp();

  const todayStr = getTodayStr ? getTodayStr() : (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  })();

  const history = data.calendarHistory || {};
  const initialDate = selectedCalendarDate || todayStr;

  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [viewYear, setViewYear] = useState(() => Number(initialDate.split('-')[0]) || 2026);
  const [viewMonth, setViewMonth] = useState(() => (Number(initialDate.split('-')[1]) || 8) - 1);
  const [isMonthExpanded, setIsMonthExpanded] = useState(false);
  const [revokeModalTask, setRevokeModalTask] = useState(null);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [quickPickerMode, setQuickPickerMode] = useState(null); // null | 'library' | 'routine'
  const [scheduleFeedback, setScheduleFeedback] = useState('');
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' | 'history'
  const [confirmAction, setConfirmAction] = useState(null);
  const [isAuditEditUnlocked, setIsAuditEditUnlocked] = useState(false);
  const detailRef = useRef(null);

  useEffect(() => {
    if (!selectedCalendarDate) return;
    const [y, m] = selectedCalendarDate.split('-').map(Number);
    if (y && m) {
      setViewYear(y);
      setViewMonth(m - 1);
    }
    setSelectedDate(selectedCalendarDate);
    setViewMode('calendar');
    setQuickPickerMode(null);
    setScheduleFeedback('');
  }, [selectedCalendarDate]);

  const handleSelectDate = (dateStr) => {
    if (!dateStr) return;
    setSelectedDate(dateStr);
    const [y, m] = dateStr.split('-').map(Number);
    if (y && m) {
      setViewYear(y);
      setViewMonth(m - 1);
    }
    if (setSelectedCalendarDate) setSelectedCalendarDate(dateStr);
    setQuickPickerMode(null);
    setScheduleFeedback('');
    if (detailRef.current && typeof detailRef.current.scrollIntoView === 'function') {
      detailRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleShiftDay = (deltaDays) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const next = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
    const nextStr = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
    handleSelectDate(nextStr);
  };

  const handleJumpToToday = () => {
    const [y, m] = todayStr.split('-').map(Number);
    setViewYear(y);
    setViewMonth(m - 1);
    handleSelectDate(todayStr);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear(y => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear(y => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const monthDays = Array.from({ length: daysInMonth }, (_, i) => {
    const dayStr = String(i + 1).padStart(2, '0');
    return `${monthPrefix}-${dayStr}`;
  });

  const targetChild = data.children.find(c => c.id === activeChildControlId) || data.children[0];

  // Auto-lock past-day audit editing whenever date, child, or view mode changes
  useEffect(() => {
    setIsAuditEditUnlocked(false);
  }, [selectedDate, targetChild?.id, viewMode]);

  const handleRequestUnlockAudit = () => {
    setConfirmAction({
      title: '🔓 ¿Habilitar edición de auditoría?',
      description: `Se activarán los botones para modificar tareas pasadas, anular bonos/sanciones y reembolsar canjes del ${formatDateDisplay(selectedDate)}. Usa este modo solo para corregir errores.`,
      confirmLabel: 'Sí, habilitar edición',
      confirmVariant: 'gold',
      onConfirm: () => setIsAuditEditUnlocked(true)
    });
  };

  const handleRefundRedemption = (red) => {
    const res = refundPastRedemption(selectedDate, targetChild.id, red.id);
    if (res?.ok) {
      showToast?.({
        message: `Canje "${red.rewardTitle}" reembolsado (+${res.pointsCost} pts).`,
        variant: 'warning',
        onUndo: () => undoRefundPastRedemption(selectedDate, targetChild.id, red.id, res.refundTxId, res.revokedCouponIds)
      });
    }
  };

  const handleRevertBonusOrPenalty = (item, itemType) => {
    const res = revertPastBonusOrPenalty(selectedDate, targetChild.id, item.id, itemType);
    if (res?.ok) {
      showToast?.({
        message: itemType === 'bonus'
          ? `Bono "${res.itemLabel}" anulado (${res.pointDelta} pts).`
          : `Sanción "${res.itemLabel}" anulada (+${Math.abs(res.pointDelta)} pts).`,
        variant: 'warning',
        onUndo: () => undoRevertPastBonusOrPenalty(selectedDate, targetChild.id, item.id, itemType, res.revertTxId, res.pointDelta, res.txDate)
      });
    }
  };
  const dayData = targetChild ? history[selectedDate]?.[targetChild.id] : null;
  const allScheduledTasks = data.scheduledTasks || [];

  const isToday = selectedDate === todayStr;
  const isFuture = selectedDate > todayStr;
  const isPast = selectedDate < todayStr;

  // Tareas en vivo si es el día actual
  const todayTasks = isToday && targetChild
    ? (data.todayAssignments || [])
        .filter(a => a.childId === targetChild.id)
        .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0))
    : [];

  // Tareas preprogramadas puntuales para el día futuro seleccionado
  const scheduledForSelected = targetChild
    ? allScheduledTasks.filter(st => st.childId === targetChild.id && st.date === selectedDate)
    : [];

  // Vista previa de tareas recurrentes del catálogo que aplican a esa fecha futura
  const recurringForSelected = isFuture && targetChild
    ? (data.masterTasks || [])
        .map(mt => {
          const rule = (mt.assignedChildren || []).find(ac => (ac.childId || ac) === targetChild.id);
          if (!rule) return null;
          if (!shouldScheduleApplyOnDate || !shouldScheduleApplyOnDate(rule, selectedDate)) return null;
          return { masterTask: mt, rule };
        })
        .filter(Boolean)
    : [];

  const handleScheduleFromMaster = (mt) => {
    const res = scheduleTaskForDate(targetChild.id, selectedDate, {
      title: mt.title,
      points: mt.defaultPoints,
      isMandatory: Boolean(mt.isMandatory),
      approvalMode: mt.defaultApprovalMode || 'kid_request',
      iconSvg: mt.iconSvg || '🎯',
      note: mt.description || '',
      masterTaskId: mt.id
    });
    if (res?.ok) {
      setScheduleFeedback(`"${mt.title}" programada para ${formatDateDisplay(selectedDate)}.`);
      setQuickPickerMode(null);
    }
  };

  const handleScheduleFromRoutine = (routine) => {
    const steps = routine.tasks || [];
    steps.forEach(t => {
      const matchedMaster = (data.masterTasks || []).find(
        mt => mt.id === t.masterTaskId || mt.title.toLowerCase().trim() === (t.title || '').toLowerCase().trim()
      );
      scheduleTaskForDate(targetChild.id, selectedDate, {
        title: t.title,
        points: t.points ?? matchedMaster?.defaultPoints ?? 15,
        isMandatory: Boolean(t.isMandatory || matchedMaster?.isMandatory),
        approvalMode: matchedMaster?.defaultApprovalMode || 'kid_request',
        iconSvg: t.iconSvg || matchedMaster?.iconSvg || '🚀',
        note: `De rutina: ${routine.title}`,
        masterTaskId: t.masterTaskId || matchedMaster?.id || null
      });
    });
    setScheduleFeedback(`Rutina "${routine.title}" (${steps.length} tareas) programada para ${formatDateDisplay(selectedDate)}.`);
    setQuickPickerMode(null);
  };

  if (!targetChild) {
    return (
      <div className="max-w-2xl mx-auto pb-24">
        <GlassCard className="p-6 text-center border-2 border-dashed border-slate-300 space-y-2">
          <h2 className="text-lg font-extrabold text-[#1E3A5F]">Sin hijos registrados</h2>
          <p className="text-xs font-semibold text-slate-500">
            Agrega tu primer hijo en Ajustes del Hogar para consultar su calendario y progreso.
          </p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-24 select-none">
      
      {/* Header */}
      <div className="space-y-3 pt-2">
        <div>
          <h2 className="text-2xl font-extrabold text-[#1E3A5F] flex items-center gap-2">
            <span>📅 Calendario & Auditoría Retroactiva</span>
          </h2>
          <p className="text-xs font-semibold text-slate-500">
            Revisa tareas de días anteriores, consulta hoy o preprograma actividades para días futuros
          </p>
        </div>

        {/* Fila compacta: Selector de niños + Selector de fecha + Ver mes */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 bg-white p-2.5 rounded-squircle-md border-2 border-slate-200 shadow-sm">
          {/* Child Selector Pills */}
          <div className="flex bg-slate-100 p-1 rounded-squircle-sm border border-slate-200">
            {data.children.map(c => (
              <button
                key={c.id}
                onClick={() => setActiveChildControlId(c.id)}
                className={`px-3 py-1.5 text-xs font-bold rounded-squircle-sm transition ${
                  activeChildControlId === c.id
                    ? 'bg-[#1E3A5F] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <AppIcon value={c.avatar} fallback="🧒" size={18} />
                  <span>{c.name}</span>
                </span>
              </button>
            ))}
          </div>

          {/* Compact Date Selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleShiftDay(-1)}
              aria-label="Día anterior"
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#1E3A5F] transition"
            >
              <ChevronLeft size={16} />
            </button>
            <input
              type="date"
              aria-label="Seleccionar fecha"
              value={selectedDate}
              onChange={(e) => handleSelectDate(e.target.value)}
              className="px-2 py-1 rounded-lg bg-white border-2 border-slate-200 text-xs font-extrabold text-[#1E3A5F] focus:border-sky-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => handleShiftDay(1)}
              aria-label="Día siguiente"
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#1E3A5F] transition"
            >
              <ChevronRight size={16} />
            </button>
            <button
              type="button"
              onClick={handleJumpToToday}
              className="px-2.5 py-1.5 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-800 font-extrabold text-[11px] transition"
            >
              📍 Hoy
            </button>
            <button
              type="button"
              onClick={() => setIsMonthExpanded(v => !v)}
              aria-expanded={isMonthExpanded}
              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-extrabold transition ${
                isMonthExpanded
                  ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                  : 'bg-slate-50 text-[#1E3A5F] border-slate-300 hover:bg-slate-100'
              }`}
            >
              {isMonthExpanded ? 'Ocultar mes ▴' : 'Ver mes ▾'}
            </button>
          </div>
        </div>
      </div>

      {/* Mapa de calor mensual opcional (colapsado por defecto) */}
      {isMonthExpanded && (
        <GlassCard className="p-4 border-2 border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs font-bold text-slate-600">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Mes anterior"
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#1E3A5F] transition"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="min-w-[120px] text-center font-extrabold text-[#1E3A5F]">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </span>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Mes siguiente"
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#1E3A5F] transition"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-[11px]">
              <span className="flex items-center gap-1 text-emerald-700">🟢 Completo</span>
              <span className="flex items-center gap-1 text-amber-700">🟡 Parcial</span>
              <span className="flex items-center gap-1 text-rose-700">🔴 Sanción/Omisión</span>
              <span className="flex items-center gap-1 text-indigo-700">📅 Programado</span>
              <span className="flex items-center gap-1 text-slate-500">⚪ Sin tareas</span>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {monthDays.map(dateStr => {
              const entry = history[dateStr]?.[targetChild.id];
              const isSelected = selectedDate === dateStr;
              const isDayToday = dateStr === todayStr;
              const isDayFuture = dateStr > todayStr;
              const scheduledCount = allScheduledTasks.filter(
                st => st.childId === targetChild.id && st.date === dateStr
              ).length;
              const todayLiveCount = isDayToday
                ? (data.todayAssignments || []).filter(a => a.childId === targetChild.id).length
                : 0;
              const status = entry?.status || 'empty';
              const isFull = status === 'full';
              const isPartial = status === 'partial';
              const isMissed = status === 'missed';
              const dayNum = dateStr.split('-')[2];

              return (
                <button
                  key={dateStr}
                  type="button"
                  data-testid={`cal-day-${dateStr}`}
                  onClick={() => handleSelectDate(dateStr)}
                  title={isDayFuture ? `Programar tareas para ${formatDateDisplay(dateStr)}` : `Ver tareas de ${formatDateDisplay(dateStr)}`}
                  className={`p-2 rounded-squircle-sm border-2 text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white shadow-md scale-102'
                      : isDayFuture && scheduledCount > 0
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-900 hover:border-indigo-400'
                      : isDayToday
                      ? 'border-sky-400 bg-sky-50 text-sky-900 hover:border-sky-500'
                      : isFull
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:border-emerald-400'
                      : isPartial
                      ? 'border-amber-300 bg-amber-50 text-amber-900 hover:border-amber-400'
                      : isMissed
                      ? 'border-rose-300 bg-rose-50 text-rose-900 hover:border-rose-400'
                      : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300'
                  }`}
                >
                  <span className="text-[11px] font-bold block opacity-85">
                    {dayNum} {MONTH_SHORT[viewMonth]} {viewYear}
                  </span>
                  <span className="text-lg block my-0.5">
                    {isDayFuture && scheduledCount > 0
                      ? '📅'
                      : isDayToday && !entry
                      ? '📍'
                      : isFull
                      ? '🟢'
                      : isPartial
                      ? '🟡'
                      : isMissed
                      ? '🔴'
                      : '⚪'}
                  </span>
                  <span className="text-[10px] font-extrabold block">
                    {entry
                      ? `+${entry.netPoints || 0} pts`
                      : isDayFuture && scheduledCount > 0
                      ? `${scheduledCount} prog.`
                      : isDayToday
                      ? `Hoy (${todayLiveCount})`
                      : '—'}
                  </span>
                </button>
              );
            })}
          </div>
        </GlassCard>
      )}

      {/* Selector de vista: Fecha seleccionada vs Historial de Sucesos */}
      <div className="flex bg-slate-200/70 p-1.5 rounded-squircle-md border border-slate-300 max-w-md mx-auto">
        <button
          type="button"
          onClick={() => setViewMode('calendar')}
          className={`flex-1 py-2 rounded-squircle-sm text-xs font-extrabold transition ${
            viewMode === 'calendar'
              ? 'bg-[#1E3A5F] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          📅 {isToday ? `Hoy (${formatDateDisplay(selectedDate)})` : formatDateDisplay(selectedDate)}
        </button>
        <button
          type="button"
          onClick={() => setViewMode('history')}
          className={`flex-1 py-2 rounded-squircle-sm text-xs font-extrabold transition ${
            viewMode === 'history'
              ? 'bg-[#1E3A5F] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          📜 Historial de Sucesos
        </button>
      </div>

      {viewMode === 'history' ? (
        <ChildEventHistory childId={targetChild.id} selectedDate={selectedDate} />
      ) : (
        <>

      {/* Detalle del Día Seleccionado: Pasado (Auditoría) | Hoy | Futuro (Programación) */}
      <div ref={detailRef}>
        <GlassCard className={`p-5 border-2 ${isFuture ? 'border-indigo-200 bg-indigo-50/20' : isToday ? 'border-sky-200 bg-sky-50/20' : 'border-slate-200'}`}>
          
          {/* Day Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-200">
            <div>
              <span className={`text-xs font-bold uppercase ${isFuture ? 'text-indigo-600' : isToday ? 'text-sky-600' : 'text-slate-400'}`}>
                {isFuture
                  ? '📅 Programación de Día Futuro'
                  : isToday
                  ? '📍 Jornada Actual (Hoy)'
                  : 'Auditoría del Día Seleccionado'}
              </span>
              <h3 className="text-xl font-extrabold text-[#1E3A5F]">
                {formatDateDisplay(selectedDate)} ({targetChild.name})
              </h3>
            </div>

            {isPast && (
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-extrabold text-xs">
                  ⭐ Balance Neto: +{dayData?.netPoints || 0} pts
                </span>
                {((dayData?.penaltiesList?.length || 0) > 0 || (dayData?.penalties || 0) > 0) && (
                  <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-800 font-extrabold text-xs">
                    ⚠️ Sanciones registradas
                  </span>
                )}
              </div>
            )}

            {isToday && (
              <div className="flex items-center gap-2">
                <ChunkyButton
                  variant="sky"
                  size="sm"
                  onClick={() => setIsScheduleModalOpen(true)}
                  className="text-xs font-bold"
                >
                  <Plus size={14} /> Agregar Tarea Hoy
                </ChunkyButton>
                <button
                  type="button"
                  onClick={() => setActiveParentTab('child_control')}
                  className="px-3 py-1.5 rounded-squircle-sm bg-white border border-sky-300 text-sky-800 text-xs font-bold hover:bg-sky-50 flex items-center gap-1 transition"
                >
                  <span>Control Día a Día</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            )}

            {isFuture && (
              <div className="flex flex-wrap items-center gap-2">
                <ChunkyButton
                  variant="sky"
                  size="sm"
                  onClick={() => {
                    setQuickPickerMode(null);
                    setIsScheduleModalOpen(true);
                  }}
                  className="text-xs font-bold"
                >
                  <Plus size={14} /> Programar Tarea
                </ChunkyButton>
                <button
                  type="button"
                  onClick={() => setQuickPickerMode(m => m === 'library' ? null : 'library')}
                  className={`px-3 py-1.5 rounded-squircle-sm border text-xs font-bold flex items-center gap-1 transition ${
                    quickPickerMode === 'library'
                      ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                      : 'bg-white text-[#1E3A5F] border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <BookOpen size={13} /> Desde Biblioteca
                </button>
                <button
                  type="button"
                  onClick={() => setQuickPickerMode(m => m === 'routine' ? null : 'routine')}
                  className={`px-3 py-1.5 rounded-squircle-sm border text-xs font-bold flex items-center gap-1 transition ${
                    quickPickerMode === 'routine'
                      ? 'bg-amber-500 text-white border-amber-600'
                      : 'bg-white text-amber-800 border-amber-300 hover:bg-amber-50'
                  }`}
                >
                  <Rocket size={13} /> Programar Rutina
                </button>
              </div>
            )}
          </div>

          {scheduleFeedback && (
            <div className="mb-4 p-2.5 rounded-squircle-sm bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold">
              ✅ {scheduleFeedback}
            </div>
          )}

          {/* MODO FUTURO: Selector rápido de Biblioteca o Rutinas */}
          {isFuture && quickPickerMode === 'library' && (
            <div className="mb-4 p-3 rounded-squircle-sm bg-white border-2 border-sky-200 space-y-2">
              <p className="text-xs font-extrabold text-[#1E3A5F]">
                Elige una tarea de la Biblioteca para programar el {formatDateDisplay(selectedDate)}:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {(data.masterTasks || []).map(mt => (
                  <button
                    key={mt.id}
                    type="button"
                    onClick={() => handleScheduleFromMaster(mt)}
                    className="p-2 rounded-squircle-sm border border-slate-200 hover:border-sky-400 hover:bg-sky-50 text-left flex items-center justify-between gap-2 transition text-xs"
                  >
                    <span className="font-bold text-[#1E3A5F] flex items-center gap-1.5">
                      <AppIcon value={mt.iconSvg} fallback="🎯" size={20} />
                      <span>{mt.title}</span>
                    </span>
                    <span className="font-extrabold text-amber-700 shrink-0">+{mt.defaultPoints}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {isFuture && quickPickerMode === 'routine' && (
            <div className="mb-4 p-3 rounded-squircle-sm bg-white border-2 border-amber-200 space-y-2">
              <p className="text-xs font-extrabold text-[#1E3A5F]">
                Elige una rutina para programar el {formatDateDisplay(selectedDate)}:
              </p>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {(data.masterRoutines || []).map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleScheduleFromRoutine(r)}
                    className="w-full p-2.5 rounded-squircle-sm border border-slate-200 hover:border-amber-400 hover:bg-amber-50 text-left flex items-center justify-between gap-2 transition text-xs"
                  >
                    <span className="font-bold text-[#1E3A5F] flex items-center gap-2">
                      <AppIcon value={r.icon} fallback="🚀" size={22} />
                      <span>{r.title}</span>
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {(r.tasks || []).length} tareas
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* MODO FUTURO: Tareas preprogramadas + vista previa recurrentes */}
          {isFuture && (
            <div className="space-y-5">
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-indigo-800 uppercase tracking-wider">
                  Tareas Preprogramadas para esta fecha ({scheduledForSelected.length}):
                </p>

                {scheduledForSelected.length === 0 ? (
                  <p className="text-xs text-slate-500 italic bg-white p-3 rounded-squircle-sm border border-dashed border-slate-300">
                    No hay tareas adicionales preprogramadas para el {formatDateDisplay(selectedDate)}. Usa los botones de arriba para programar una tarea o rutina.
                  </p>
                ) : (
                  scheduledForSelected.map(st => (
                    <div
                      key={st.id}
                      className="p-3.5 rounded-squircle-sm border-2 border-indigo-200 bg-white flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5">
                        <AppIcon value={st.iconSvg} fallback="⭐" size={24} />
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h5 className="font-bold text-sm text-[#1E3A5F]">{st.title}</h5>
                            {st.isMandatory && (
                              <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-full">
                                🔒 Obligatoria
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            <span className="font-bold text-amber-700">+{st.points} pts</span>
                            {st.note && <span>• {st.note}</span>}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            title: '🗑️ ¿Quitar tarea programada?',
                            description: `Se quitará "${st.title}" programada para el ${formatDateDisplay(selectedDate)}.`,
                            confirmLabel: 'Sí, quitar tarea',
                            onConfirm: () => removeScheduledTask(st.id)
                          })
                        }
                        className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                        title="Quitar tarea programada"
                        aria-label={`Quitar tarea programada ${st.title}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-2">
                <p className="text-xs font-extrabold text-slate-600 uppercase tracking-wider">
                  🔄 Tareas Recurrentes Previstas ({recurringForSelected.length}):
                </p>

                {recurringForSelected.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
                    Ninguna tarea recurrente aplica a esta fecha.
                  </p>
                ) : (
                  recurringForSelected.map(({ masterTask, rule }) => (
                    <div
                      key={masterTask.id}
                      className="p-3 rounded-squircle-sm border border-slate-200 bg-slate-50/80 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <AppIcon value={masterTask.iconSvg} fallback="🎯" size={22} />
                        <div>
                          <span className="font-bold text-[#1E3A5F] block">{masterTask.title}</span>
                          <span className="text-[11px] text-slate-500">
                            {rule.scheduleText || 'Recurrente'} • +{masterTask.defaultPoints} pts
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full">
                        Automática
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* MODO HOY: Tareas en vivo de todayAssignments */}
          {isToday && (
            <div className="space-y-2.5">
              <p className="text-xs font-extrabold text-[#1E3A5F] uppercase tracking-wider">
                Tareas de Hoy ({todayTasks.length}):
              </p>

              {todayTasks.length === 0 ? (
                <p className="text-xs text-slate-500 italic">
                  No hay tareas asignadas hoy para {targetChild.name}.
                </p>
              ) : (
                todayTasks.map(task => {
                  const isApproved = task.status === 'approved';
                  const isRequested = task.status === 'requested';
                  return (
                    <div
                      key={task.id}
                      className={`p-3.5 rounded-squircle-sm border-2 flex items-center justify-between gap-3 ${
                        isApproved
                          ? 'bg-emerald-50/50 border-emerald-200'
                          : isRequested
                          ? 'bg-amber-50/60 border-amber-300'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {isApproved ? (
                          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                        ) : (
                          <Clock size={18} className={isRequested ? 'text-amber-500 shrink-0' : 'text-slate-400 shrink-0'} />
                        )}
                        <div>
                          <h5 className="font-bold text-sm text-[#1E3A5F]">{task.title}</h5>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            <span className="font-bold text-amber-700">+{task.points} pts</span>
                            <span>•</span>
                            <span>
                              {isApproved
                                ? `Aprobada por ${task.approvedBy || 'Papás'}`
                                : isRequested
                                ? 'Esperando tu aprobación'
                                : 'Pendiente'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* MODO PASADO: Auditoría completa con candado de seguridad */}
          {isPast && (
            <>
              {/* Barra de seguridad para habilitar edición */}
              <div
                className={`mb-4 p-3 rounded-squircle-sm border-2 flex flex-wrap items-center justify-between gap-2 ${
                  isAuditEditUnlocked
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  {isAuditEditUnlocked ? (
                    <>
                      <Unlock size={15} className="text-amber-600 shrink-0" />
                      <span>Modo edición activo: los botones de modificación y reembolso están habilitados.</span>
                    </>
                  ) : (
                    <>
                      <Lock size={15} className="text-slate-500 shrink-0" />
                      <span>Modo lectura protegido: habilita edición para modificar tareas pasadas o reembolsar.</span>
                    </>
                  )}
                </div>

                {isAuditEditUnlocked ? (
                  <button
                    type="button"
                    onClick={() => setIsAuditEditUnlocked(false)}
                    className="px-3 py-1.5 rounded-squircle-sm bg-white border border-amber-400 text-amber-900 hover:bg-amber-100 text-xs font-extrabold flex items-center gap-1 transition"
                  >
                    <Lock size={13} />
                    <span>Bloquear Edición</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRequestUnlockAudit}
                    className="px-3 py-1.5 rounded-squircle-sm bg-amber-400 border border-amber-500 text-amber-950 hover:bg-amber-500 text-xs font-extrabold flex items-center gap-1 shadow-sm transition"
                  >
                    <Unlock size={13} />
                    <span>Habilitar Edición de Auditoría</span>
                  </button>
                )}
              </div>

              {/* Tareas del Día y Botones de Corrección */}
              <div className="space-y-3">
                <p className="text-xs font-extrabold text-[#1E3A5F] uppercase tracking-wider">
                  Tareas Realizadas vs Omitidas:
                </p>

                {dayData?.tasks?.map(task => {
                  const isApproved = task.status === 'approved';
                  const isUnreviewed = task.status === 'unreviewed';
                  const isIncompleteRevoked = task.status === 'incomplete_revoked';

                  const resolutionLabels = {
                    repair_task: 'Tarea de reparación (0 pts)',
                    revoke_coupon: 'Cupón eliminado',
                    deduct_points: 'Puntos descontados',
                    no_penalty: 'Sin penalización'
                  };

                  return (
                    <div
                      key={task.id}
                      className={`p-3.5 rounded-squircle-sm border-2 flex items-center justify-between gap-3 ${
                        isApproved
                          ? 'bg-emerald-50/50 border-emerald-200'
                          : isUnreviewed
                          ? 'bg-orange-50/60 border-orange-300'
                          : 'bg-rose-50/50 border-rose-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {isApproved ? (
                          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle size={18} className={isUnreviewed ? 'text-orange-500 shrink-0' : 'text-rose-500 shrink-0'} />
                        )}
                        <div>
                          <h5 className="font-bold text-sm text-[#1E3A5F]">
                            {task.title}
                          </h5>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            <span className="font-bold text-amber-700">+{task.points} pts</span>
                            <span>•</span>
                            <span>
                              {isApproved
                                ? `Aprobado por ${task.approvedBy || 'Papás'}`
                                : isUnreviewed
                                ? `Marcada por el niño (${task.completedAt || 'sin hora'}) — Sin revisar`
                                : isIncompleteRevoked
                                ? 'Mal realizada / Incompleta'
                                : task.resolutionType === 'approved_by_error'
                                ? 'No realizada (aprobación deshecha)'
                                : 'No realizada'}
                            </span>
                            {task.isRetroactivelyModified && (
                              <span className="text-purple-600 font-bold bg-purple-100 px-1.5 rounded">
                                Modificado
                              </span>
                            )}
                            {isIncompleteRevoked && task.resolutionType && (
                              <span className="text-rose-700 font-bold bg-rose-100 px-1.5 rounded">
                                {resolutionLabels[task.resolutionType] || task.resolutionType}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Retroactive Action Button */}
                      {isApproved ? (
                        <button
                          type="button"
                          disabled={!isAuditEditUnlocked}
                          onClick={() => isAuditEditUnlocked && setRevokeModalTask(task)}
                          className={`px-3 py-1.5 rounded-squircle-sm text-xs font-bold border flex items-center gap-1 shadow-sm transition ${
                            isAuditEditUnlocked
                              ? 'bg-white border-rose-300 text-rose-700 hover:bg-rose-50'
                              : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-70 shadow-none'
                          }`}
                          title={isAuditEditUnlocked ? 'Reportar como mal realizada o incompleta (4 opciones)' : 'Habilita Edición de Auditoría para modificar'}
                        >
                          <RefreshCw size={13} />
                          <span>Modificar Validación / Desmarcar (-{task.points})</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!isAuditEditUnlocked}
                          onClick={() => isAuditEditUnlocked && modifyPastTaskValidation(selectedDate, targetChild.id, task.id)}
                          className={`px-3 py-1.5 rounded-squircle-sm text-xs font-bold border flex items-center gap-1 shadow-sm transition ${
                            isAuditEditUnlocked
                              ? 'bg-emerald-500 border-emerald-600 text-white hover:bg-emerald-600'
                              : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-70 shadow-none'
                          }`}
                          title={isAuditEditUnlocked ? 'Validar tarea como realizada y acreditar puntos hoy' : 'Habilita Edición de Auditoría para modificar'}
                        >
                          <RefreshCw size={13} />
                          <span>Validar como Realizada Ahora (+{task.points})</span>
                        </button>
                      )}
                    </div>
                  );
                })}

                {(!dayData?.tasks || dayData.tasks.length === 0) && (
                  <p className="text-xs text-slate-400 italic">No hay registros de tareas en esta fecha.</p>
                )}
              </div>

              {/* Bonos Especiales en esta Fecha */}
              {dayData?.bonuses && dayData.bonuses.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-200 space-y-3">
                  <p className="text-xs font-extrabold text-amber-700 uppercase tracking-wider">
                    Bonos Rápidos Especiales en esta Fecha:
                  </p>

                  {dayData.bonuses.map(b => (
                    <div
                      key={b.id}
                      className="p-3.5 rounded-squircle-sm border-2 border-amber-200 bg-amber-50/40 flex items-center justify-between gap-3"
                    >
                      <div>
                        <h5 className="font-bold text-sm text-[#1E3A5F]">
                          ⭐ {b.reason || 'Bono especial'}
                        </h5>
                        <p className="text-[11px] text-slate-500">
                          Puntos: <strong className="text-amber-700">+{b.points} pts</strong> • {b.timestamp ? new Date(b.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </p>
                      </div>

                      {b.isReversed ? (
                        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-squircle-sm border border-slate-200">
                          ↩️ Bono Anulado (-{b.points} pts)
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!isAuditEditUnlocked}
                          onClick={() =>
                            isAuditEditUnlocked &&
                            setConfirmAction({
                              title: '↩️ ¿Anular este bono?',
                              description: `Se anulará el bono "${b.reason || 'Bono especial'}" y se ajustarán -${b.points} pts en el historial.`,
                              confirmLabel: 'Sí, anular bono',
                              confirmVariant: 'gold',
                              onConfirm: () => handleRevertBonusOrPenalty(b, 'bonus')
                            })
                          }
                          className={`px-3 py-1.5 rounded-squircle-sm border text-xs font-bold shadow-sm flex items-center gap-1 transition ${
                            isAuditEditUnlocked
                              ? 'bg-white border-amber-300 text-amber-800 hover:bg-amber-100'
                              : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-70 shadow-none'
                          }`}
                        >
                          <RotateCcw size={13} />
                          <span>Anular Bono (-{b.points})</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Sanciones Disciplinarias en esta Fecha */}
              {dayData?.penaltiesList && dayData.penaltiesList.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-200 space-y-3">
                  <p className="text-xs font-extrabold text-rose-700 uppercase tracking-wider">
                    Sanciones Disciplinarias en esta Fecha:
                  </p>

                  {dayData.penaltiesList.map(p => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-squircle-sm border-2 border-rose-200 bg-rose-50/40 flex items-center justify-between gap-3"
                    >
                      <div>
                        <h5 className="font-bold text-sm text-[#1E3A5F]">
                          ⚠️ {p.reason || 'Sanción disciplinaria'}
                        </h5>
                        <p className="text-[11px] text-slate-500">
                          Descuento: <strong className="text-rose-700">{p.points} pts</strong> • {p.timestamp ? new Date(p.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </p>
                      </div>

                      {p.isReversed ? (
                        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-squircle-sm border border-slate-200">
                          ↩️ Sanción Anulada (+{Math.abs(p.points)} pts devueltos)
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!isAuditEditUnlocked}
                          onClick={() =>
                            isAuditEditUnlocked &&
                            setConfirmAction({
                              title: '↩️ ¿Anular esta sanción?',
                              description: `Se anulará la sanción "${p.reason || 'Sanción disciplinaria'}" y se devolverán +${Math.abs(p.points)} pts.`,
                              confirmLabel: 'Sí, anular sanción',
                              confirmVariant: 'green',
                              onConfirm: () => handleRevertBonusOrPenalty(p, 'penalty')
                            })
                          }
                          className={`px-3 py-1.5 rounded-squircle-sm border text-xs font-bold shadow-sm flex items-center gap-1 transition ${
                            isAuditEditUnlocked
                              ? 'bg-white border-rose-300 text-rose-800 hover:bg-rose-100'
                              : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-70 shadow-none'
                          }`}
                        >
                          <RotateCcw size={13} />
                          <span>Anular Sanción (+{Math.abs(p.points)})</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Premios Canjeados y Reembolsos */}
              {dayData?.redemptions && dayData.redemptions.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-200 space-y-3">
                  <p className="text-xs font-extrabold text-purple-900 uppercase tracking-wider">
                    Canjes de Premios en esta Fecha:
                  </p>

                  {dayData.redemptions.map(red => (
                    <div
                      key={red.id}
                      className="p-3.5 rounded-squircle-sm border-2 border-purple-200 bg-purple-50/40 flex items-center justify-between gap-3"
                    >
                      <div>
                        <h5 className="font-bold text-sm text-[#1E3A5F]">
                          🎁 {red.rewardTitle}
                        </h5>
                        <p className="text-[11px] text-slate-500">
                          Costo: <strong className="text-purple-700">-{red.pointsCost} pts</strong> • {red.redeemedAt}
                        </p>
                      </div>

                      {red.isRefunded ? (
                        <span className="text-xs font-bold text-purple-700 bg-purple-100 px-3 py-1.5 rounded-squircle-sm border border-purple-200">
                          ↩️ Reembolsado (+{red.pointsCost} pts devueltos)
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!isAuditEditUnlocked}
                          onClick={() =>
                            isAuditEditUnlocked &&
                            setConfirmAction({
                              title: '↩️ ¿Anular y reembolsar canje?',
                              description: `Se marcará como reembolsado el canje "${red.rewardTitle}" y se devolverán +${red.pointsCost} pts.`,
                              confirmLabel: 'Sí, reembolsar canje',
                              confirmVariant: 'green',
                              onConfirm: () => handleRefundRedemption(red)
                            })
                          }
                          className={`px-3 py-1.5 rounded-squircle-sm border text-xs font-bold shadow-sm flex items-center gap-1 transition ${
                            isAuditEditUnlocked
                              ? 'bg-white border-purple-300 text-purple-800 hover:bg-purple-100'
                              : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-70 shadow-none'
                          }`}
                        >
                          <RotateCcw size={13} />
                          <span>Anular y Reembolsar Canje (+{red.pointsCost})</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

        </GlassCard>
      </div>
        </>
      )}

      {/* Modal de confirmación para acciones sensibles/destructivas */}
      <ConfirmActionModal
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title={confirmAction?.title}
        description={confirmAction?.description}
        confirmLabel={confirmAction?.confirmLabel}
        confirmVariant={confirmAction?.confirmVariant || 'coral'}
        onConfirm={confirmAction?.onConfirm}
      />

      {/* Modal unificado de 4 opciones ante tarea mal realizada / incompleta */}
      <RevokeTaskModal
        isOpen={Boolean(revokeModalTask)}
        onClose={() => setRevokeModalTask(null)}
        scope="history"
        dateStr={selectedDate}
        childId={targetChild.id}
        task={revokeModalTask}
      />

      {/* Modal para agregar tarea en hoy o preprogramar en fecha futura */}
      <QuickTaskModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        childId={targetChild.id}
        targetDate={selectedDate}
      />

    </div>
  );
};
