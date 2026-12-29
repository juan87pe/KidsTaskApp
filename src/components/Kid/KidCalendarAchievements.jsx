import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { AppIcon } from '../Common/AppIcon';
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Clock,
  XCircle,
  Circle
} from 'lucide-react';
import { GlassCard } from '../Common/GlassCard';
import { formatDateDisplay, getLocalDateFromIso, shiftDateStr } from '../../utils/dateFormat';

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

const parseYearMonth = (dateStr) => {
  const [y, m] = dateStr.split('-').map(Number);
  return { year: y, month: m - 1 };
};

const pad2 = (n) => String(n).padStart(2, '0');

export const KidCalendarAchievements = () => {
  const { data, activeChild, getTodayStr } = useApp();
  const todayStr = getTodayStr ? getTodayStr() : getLocalDateFromIso(new Date().toISOString());
  const history = data.calendarHistory || {};

  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [isMonthExpanded, setIsMonthExpanded] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => parseYearMonth(todayStr));

  const isToday = selectedDate === todayStr;
  const todayYM = parseYearMonth(todayStr);
  const isCurrentMonthView = viewMonth.year === todayYM.year && viewMonth.month === todayYM.month;

  const selectDate = (nextDate) => {
    if (!nextDate) return;
    const clamped = nextDate > todayStr ? todayStr : nextDate;
    setSelectedDate(clamped);
    setViewMonth(parseYearMonth(clamped));
  };

  const shiftMonth = (delta) => {
    setViewMonth(prev => {
      const dt = new Date(prev.year, prev.month + delta, 1);
      const next = { year: dt.getFullYear(), month: dt.getMonth() };
      if (next.year > todayYM.year || (next.year === todayYM.year && next.month > todayYM.month)) {
        return prev;
      }
      return next;
    });
  };

  const getDaySummary = (dateStr) => {
    if (!activeChild) {
      return { status: 'empty', netPoints: 0, tasks: [] };
    }

    if (dateStr === todayStr) {
      const liveTasks = (data.todayAssignments || [])
        .filter(a => a.childId === activeChild.id)
        .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

      const approvedCount = liveTasks.filter(t => t.status === 'approved').length;
      const taskPts = liveTasks
        .filter(t => t.status === 'approved')
        .reduce((sum, t) => sum + (Number(t.points) || 0), 0);

      const bonusPts = (data.transactions || [])
        .filter(
          tx =>
            tx.childId === activeChild.id &&
            tx.date === todayStr &&
            tx.type === 'bonus' &&
            !tx.isReversed
        )
        .reduce((sum, tx) => sum + Math.abs(Number(tx.points) || 0), 0);

      let status = 'empty';
      if (liveTasks.length > 0) {
        if (approvedCount === liveTasks.length) {
          status = 'full';
        } else if (approvedCount > 0) {
          status = 'partial';
        } else if (liveTasks.some(t => t.status === 'incomplete_revoked' || t.status === 'missed')) {
          status = 'missed';
        } else {
          status = 'pending';
        }
      }

      return { status, netPoints: taskPts + bonusPts, tasks: liveTasks };
    }

    const entry = history[dateStr]?.[activeChild.id];
    if (!entry) {
      return { status: 'empty', netPoints: 0, tasks: [] };
    }

    return {
      status: entry.status || 'empty',
      netPoints: entry.netPoints || 0,
      tasks: entry.tasks || []
    };
  };

  const dayDetail = getDaySummary(selectedDate);

  const monthCells = useMemo(() => {
    const firstDay = new Date(viewMonth.year, viewMonth.month, 1);
    const daysInMonth = new Date(viewMonth.year, viewMonth.month + 1, 0).getDate();
    const leadingBlanks = (firstDay.getDay() + 6) % 7; // Lunes = 0

    const cells = [];
    for (let i = 0; i < leadingBlanks; i++) {
      cells.push({ key: `blank-${i}`, blank: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${viewMonth.year}-${pad2(viewMonth.month + 1)}-${pad2(d)}`;
      cells.push({
        key: dateStr,
        blank: false,
        day: d,
        dateStr,
        isFuture: dateStr > todayStr,
        summary: dateStr > todayStr ? { status: 'empty', netPoints: 0, tasks: [] } : getDaySummary(dateStr)
      });
    }
    return cells;
  }, [viewMonth, history, data.todayAssignments, data.transactions, activeChild?.id, todayStr]);

  const renderTaskMeta = (status) => {
    if (status === 'approved') {
      return { icon: <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />, label: null, textClass: 'text-slate-800' };
    }
    if (status === 'requested') {
      return { icon: <Clock size={15} className="text-amber-500 shrink-0" />, label: 'En revisión', textClass: 'text-amber-900' };
    }
    if (status === 'unreviewed') {
      return { icon: <Clock size={15} className="text-orange-500 shrink-0" />, label: 'Sin revisar', textClass: 'text-orange-900' };
    }
    if (status === 'incomplete_revoked') {
      return { icon: <XCircle size={15} className="text-rose-500 shrink-0" />, label: 'Incompleta', textClass: 'line-through text-rose-400' };
    }
    if (status === 'missed' || status === 'uncompleted') {
      return { icon: <XCircle size={15} className="text-slate-400 shrink-0" />, label: 'No realizada', textClass: 'line-through text-slate-400' };
    }
    return { icon: <Circle size={15} className="text-slate-300 shrink-0" />, label: 'Pendiente', textClass: 'text-slate-600' };
  };

  return (
    <div className="space-y-4 max-w-md mx-auto pb-32 select-none">

      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-emerald-100 border-2 border-emerald-300 flex items-center justify-center text-xl">
            🏆
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#1E3A5F]">
              Mi Calendario de Logros
            </h2>
            <p className="text-xs font-semibold text-slate-500">
              Tus tareas y estrellas diarias (los cupones están en Premios 🎁)
            </p>
          </div>
        </div>

        <div className="text-2xl">
          <AppIcon value={activeChild?.avatar} fallback="⭐" size={30} />
        </div>
      </div>

      {/* Registro del Día unificado con barra de fecha y calendario mensual desplegable */}
      <GlassCard variant="gold" className="p-4 sm:p-5 border-2 border-amber-300 space-y-4">

        {/* Barra compacta de selector de fecha + botón desplegable Ver mes */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-squircle-sm bg-white/90 border border-amber-200">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => selectDate(shiftDateStr(selectedDate, -1))}
                aria-label="Día anterior"
                className="p-1.5 rounded-squircle-sm bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100 transition"
              >
                <ChevronLeft size={14} />
              </button>

              <label className="flex items-center gap-1 px-2 py-1 rounded-squircle-sm bg-amber-50/70 border border-amber-200 text-[11px] font-bold text-[#78350F]">
                <Calendar size={12} className="text-amber-600 shrink-0" />
                <input
                  type="date"
                  aria-label="Fecha de mis logros"
                  value={selectedDate}
                  max={todayStr}
                  onChange={(e) => selectDate(e.target.value)}
                  className="bg-transparent text-[11px] font-bold text-[#78350F] outline-none cursor-pointer"
                />
              </label>

              <button
                type="button"
                disabled={isToday}
                onClick={() => selectDate(shiftDateStr(selectedDate, 1))}
                aria-label="Día siguiente"
                className={`p-1.5 rounded-squircle-sm border transition ${
                  isToday
                    ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed'
                    : 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <ChevronRight size={14} />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {!isToday && (
                <button
                  type="button"
                  onClick={() => selectDate(todayStr)}
                  className="px-2.5 py-1 rounded-squircle-sm bg-amber-500 text-white text-[10px] font-extrabold hover:bg-amber-600 transition"
                >
                  Hoy
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsMonthExpanded(prev => !prev)}
                aria-expanded={isMonthExpanded}
                className="px-2.5 py-1 rounded-squircle-sm bg-amber-100 border border-amber-300 text-amber-900 hover:bg-amber-200 text-[10px] font-extrabold flex items-center gap-0.5 transition"
              >
                <span>{isMonthExpanded ? 'Ocultar mes' : 'Ver mes'}</span>
                {isMonthExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>
            </div>
          </div>

          {/* Calendario mensual real colapsable */}
          {isMonthExpanded && (
            <div className="p-3 rounded-squircle-sm bg-white border border-amber-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label="Mes anterior"
                  className="p-1 rounded-squircle-sm bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="text-xs font-extrabold text-[#1E3A5F]">
                  {MONTH_NAMES[viewMonth.month]} {viewMonth.year}
                </span>
                <button
                  type="button"
                  disabled={isCurrentMonthView}
                  onClick={() => shiftMonth(1)}
                  aria-label="Mes siguiente"
                  className={`p-1 rounded-squircle-sm transition ${
                    isCurrentMonthView
                      ? 'bg-slate-50 text-slate-300 cursor-not-allowed'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <ChevronRight size={14} />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center">
                {WEEKDAYS.map(wd => (
                  <span key={wd} className="text-[10px] font-extrabold text-slate-400 py-0.5">
                    {wd}
                  </span>
                ))}

                {monthCells.map(cell => {
                  if (cell.blank) {
                    return <div key={cell.key} />;
                  }
                  const isSelected = cell.dateStr === selectedDate;
                  const status = cell.summary.status;

                  let tileStyle = 'bg-slate-50 border-slate-200 text-slate-500';
                  let marker = '';
                  if (cell.isFuture) {
                    tileStyle = 'bg-slate-50/50 border-transparent text-slate-300 cursor-not-allowed';
                  } else if (isSelected) {
                    tileStyle = 'bg-[#1E3A5F] border-[#1E3A5F] text-white shadow-sm font-extrabold';
                    marker = status === 'full' ? '⭐' : status === 'partial' ? '🟡' : status === 'missed' ? '🔴' : '';
                  } else if (status === 'full') {
                    tileStyle = 'bg-emerald-100 border-emerald-300 text-emerald-900';
                    marker = '⭐';
                  } else if (status === 'partial') {
                    tileStyle = 'bg-amber-100 border-amber-300 text-amber-900';
                    marker = '🟡';
                  } else if (status === 'missed') {
                    tileStyle = 'bg-rose-100 border-rose-300 text-rose-900';
                    marker = '🔴';
                  }

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      disabled={cell.isFuture}
                      onClick={() => selectDate(cell.dateStr)}
                      aria-label={`${formatDateDisplay(cell.dateStr)}`}
                      className={`h-9 rounded-squircle-sm border text-[11px] font-bold flex flex-col items-center justify-center leading-none gap-0.5 transition ${tileStyle}`}
                    >
                      <span>{cell.day}</span>
                      {marker && <span className="text-[9px] leading-none">{marker}</span>}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 pt-1 border-t border-slate-100 text-[10px] font-bold text-slate-500">
                <span>⭐ Completo</span>
                <span>🟡 Parcial</span>
                <span>🔴 Incompleto</span>
                <span>⚪ Sin registro</span>
              </div>
            </div>
          )}
        </div>

        {/* Encabezado del día */}
        <div className="flex items-center justify-between border-b border-amber-200/80 pb-3">
          <div>
            <span className="text-xs font-bold text-amber-800 uppercase">
              {isToday ? 'Registro del Día • Hoy' : 'Registro del Día'}
            </span>
            <h4 className="text-lg font-extrabold text-[#78350F]">
              {formatDateDisplay(selectedDate)}
            </h4>
          </div>

          <div className="px-3 py-1 rounded-full bg-amber-200 text-amber-900 font-extrabold text-sm">
            ⭐ +{dayDetail.netPoints} Ganados
          </div>
        </div>

        {/* Lista de tareas del día (solo lectura, sin bloque de premios) */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-amber-900">
            {isToday ? 'Tus tareas de hoy:' : 'Tareas realizadas este día:'}
          </p>

          {dayDetail.tasks.map(t => {
            const meta = renderTaskMeta(t.status);
            return (
              <div
                key={t.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-squircle-sm bg-white/90 border border-amber-200 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {meta.icon}
                  <div className="min-w-0">
                    <span className={`font-bold block truncate ${meta.textClass}`}>
                      {t.title}
                    </span>
                    {meta.label && (
                      <span className="text-[10px] font-semibold text-slate-400">
                        {meta.label}
                      </span>
                    )}
                  </div>
                </div>
                <span className="font-bold text-amber-700 shrink-0">
                  +{t.points} ⭐
                </span>
              </div>
            );
          })}

          {dayDetail.tasks.length === 0 && (
            <p className="text-xs text-slate-400 italic py-1">
              No hay tareas registradas para esta fecha.
            </p>
          )}
        </div>

      </GlassCard>

    </div>
  );
};
