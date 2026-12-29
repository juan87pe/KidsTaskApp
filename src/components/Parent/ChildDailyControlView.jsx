import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AppIcon } from '../Common/AppIcon';
import { ArrowUp, ArrowDown, Trash2, CheckCircle2, Clock, Plus, BookOpen, Zap, Calendar, Sparkles, ChevronDown, ChevronUp, GripVertical, Edit2, Check, X } from 'lucide-react';
import { GlassCard } from '../Common/GlassCard';
import { ChunkyButton } from '../Common/ChunkyButton';
import { RevokeTaskModal } from '../Common/RevokeTaskModal';

export const ChildDailyControlView = ({ onOpenInjectRoutine, onOpenQuickTask, onOpenAssignMaster }) => {
  const {
    data,
    controlChild,
    activeChildControlId,
    setActiveChildControlId,
    setActiveParentTab,
    toggleTaskDirectly,
    revertDirectApproval,
    moveTaskOrder,
    reorderTasks,
    editDailyTask,
    removeTaskFromDay,
    showToast
  } = useApp();

  const [expandedNotes, setExpandedNotes] = useState({});
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverTaskId, setDragOverTaskId] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPoints, setEditPoints] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editMandatory, setEditMandatory] = useState(false);
  const [revokeModalTask, setRevokeModalTask] = useState(null);

  const startEdit = (task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditPoints(String(task.points));
    setEditNote(task.note || '');
    setEditMandatory(Boolean(task.isMandatory));
  };

  const handleSaveEdit = (task) => {
    const isLinkedToMaster = Boolean(task.masterTaskId);
    if (!isLinkedToMaster && !editTitle.trim()) return;
    editDailyTask(task.id, {
      ...(isLinkedToMaster ? {} : { title: editTitle.trim() }),
      points: Number(editPoints) || 0,
      note: editNote,
      isMandatory: editMandatory
    });
    setEditingTaskId(null);
  };

  const handleDragStartTask = (e, taskId) => {
    setDraggedTaskId(taskId);
    if (e?.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      try {
        e.dataTransfer.setData('text/plain', taskId);
      } catch {
        // ignore in synthetic test environments without full DataTransfer
      }
    }
  };

  const handleDragEndTask = () => {
    setDraggedTaskId(null);
    setDragOverTaskId(null);
  };

  const handleDropOnTask = (e, targetTaskId) => {
    if (e?.preventDefault) e.preventDefault();
    const sourceId = draggedTaskId || (() => {
      try {
        return e?.dataTransfer?.getData('text/plain') || null;
      } catch {
        return null;
      }
    })();
    if (!sourceId || sourceId === targetTaskId) {
      setDraggedTaskId(null);
      setDragOverTaskId(null);
      return;
    }
    const ids = tasks.map(t => t.id);
    const fromIdx = ids.indexOf(sourceId);
    const toIdx = ids.indexOf(targetTaskId);
    if (fromIdx < 0 || toIdx < 0) {
      setDraggedTaskId(null);
      setDragOverTaskId(null);
      return;
    }
    const nextIds = [...ids];
    const [moved] = nextIds.splice(fromIdx, 1);
    nextIds.splice(toIdx, 0, moved);
    reorderTasks(activeChildControlId, nextIds);
    setDraggedTaskId(null);
    setDragOverTaskId(null);
  };

  const toggleNote = (id) => {
    setExpandedNotes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Get current child tasks sorted by orderIndex
  if (!controlChild) {
    return (
      <div className="max-w-2xl mx-auto pb-24">
        <GlassCard className="p-6 text-center border-2 border-dashed border-slate-300 space-y-3">
          <h2 className="text-lg font-extrabold text-[#1E3A5F]">Aún no hay hijos registrados</h2>
          <p className="text-xs font-semibold text-slate-500">
            Registra a tu primer hijo en Ajustes del Hogar para empezar a asignarle tareas diarias.
          </p>
          <ChunkyButton
            variant="sky"
            size="sm"
            onClick={() => setActiveParentTab('settings')}
            className="mx-auto text-xs font-bold"
          >
            Ir a Ajustes del Hogar
          </ChunkyButton>
        </GlassCard>
      </div>
    );
  }

  const tasks = data.todayAssignments
    .filter(a => a.childId === activeChildControlId)
    .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

  return (
    <div className="space-y-5 max-w-2xl mx-auto pb-24 select-none">
      
      {/* Top Bar with Child Context & Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white rounded-squircle-lg border-2 border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center text-3xl border-3 shadow-inner"
            style={{ backgroundColor: controlChild.bgColor, borderColor: controlChild.colorTheme }}
          >
            <AppIcon value={controlChild.avatar} fallback="🧒" size={36} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#1E3A5F]">
              Ficha Diaria: {controlChild.name}
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-extrabold text-xs text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                ⭐ {controlChild.currentPoints} Puntos
              </span>
              <span className="text-xs text-slate-500 font-semibold">
                {tasks.filter(t => t.status === 'approved').length}/{tasks.length} listas hoy
              </span>
            </div>
          </div>
        </div>

        {/* Child Selector Pills & Calendar link */}
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 p-1 rounded-squircle-sm border border-slate-200">
            {data.children.map(c => (
              <button
                key={c.id}
                onClick={() => setActiveChildControlId(c.id)}
                className={`px-3 py-1 text-xs font-bold rounded-squircle-sm transition ${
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

          <button
            onClick={() => setActiveParentTab('calendar')}
            className="p-2 rounded-squircle-sm bg-white border border-slate-200 text-slate-600 hover:text-sky-600 shadow-sm transition"
            title="Calendario"
          >
            <Calendar size={16} />
          </button>
        </div>
      </div>

      {/* Action Toolbar to Assign Activities */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <ChunkyButton
          variant="sky"
          size="sm"
          onClick={() => onOpenAssignMaster(activeChildControlId)}
          className="text-xs font-bold"
        >
          <BookOpen size={14} /> Asignar Tarea Maestra
        </ChunkyButton>

        <ChunkyButton
          variant="gold"
          size="sm"
          onClick={() => onOpenInjectRoutine(activeChildControlId)}
          className="text-xs font-bold"
        >
          <Zap size={14} /> Inyectar Rutina
        </ChunkyButton>

        <ChunkyButton
          variant="gray"
          size="sm"
          onClick={() => onOpenQuickTask(activeChildControlId)}
          className="text-xs font-bold"
        >
          <Plus size={14} /> Tarea Rápida Única
        </ChunkyButton>
      </div>

      {/* Header of Tasks List with Reordering info */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h3 className="text-base font-extrabold text-[#1E3A5F]">
            Secuencia Diaria de Tareas
          </h3>
          <p className="text-xs text-slate-500 font-semibold">
            Reordena el orden de ejecución con las flechas (▲ / ▼)
          </p>
        </div>
        <span className="text-xs font-bold text-slate-400">
          {tasks.length} Tareas Asignadas
        </span>
      </div>

      {/* Tasks List with Sequential Controls */}
      <div className="space-y-3">
        {tasks.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-squircle-lg border-2 border-dashed border-slate-200">
            <span className="text-3xl block mb-2">📋</span>
            <p className="font-bold text-[#1E3A5F]">No hay tareas asignadas para hoy</p>
            <p className="text-xs text-slate-400 mt-1">Usa los botones superiores para asignar tareas o inyectar una rutina.</p>
          </div>
        ) : (
          tasks.map((task, idx) => {
            const isApproved = task.status === 'approved';
            const isRequested = task.status === 'requested';
            const isExpanded = expandedNotes[task.id];

            return (
              <GlassCard
                key={task.id}
                draggable
                onDragStart={(e) => handleDragStartTask(e, task.id)}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverTaskId !== task.id) setDragOverTaskId(task.id);
                }}
                onDragLeave={() => {
                  if (dragOverTaskId === task.id) setDragOverTaskId(null);
                }}
                onDrop={(e) => handleDropOnTask(e, task.id)}
                onDragEnd={handleDragEndTask}
                className={`border-2 transition ${
                  draggedTaskId === task.id
                    ? 'opacity-60 border-sky-400'
                    : dragOverTaskId === task.id
                    ? 'border-sky-500 ring-2 ring-sky-200'
                    : ''
                } ${
                  isApproved
                    ? 'bg-emerald-50/50 border-emerald-300'
                    : isRequested
                    ? 'bg-amber-50/60 border-amber-300'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  
                  {/* Order Index & Icon & Details */}
                  <div className="flex items-center gap-3">
                    <span
                      draggable
                      data-testid={`drag-handle-${task.id}`}
                      aria-label={`Arrastrar ${task.title}`}
                      onDragStart={(e) => {
                        e.stopPropagation();
                        handleDragStartTask(e, task.id);
                      }}
                      onDragEnd={handleDragEndTask}
                      className="cursor-grab active:cursor-grabbing p-1 -ml-1 rounded text-slate-400 hover:text-[#1E3A5F] hover:bg-slate-100 select-none"
                      title="Arrastrar para reordenar"
                    >
                      <GripVertical size={18} />
                    </span>
                    
                    {/* Up/Down Reorder Buttons */}
                    <div className="flex flex-col gap-1">
                      <button
                        disabled={idx === 0}
                        onClick={() => moveTaskOrder(task.id, 'up')}
                        className={`p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 transition ${
                          idx === 0 ? 'opacity-30 cursor-not-allowed' : ''
                        }`}
                        title="Subir orden"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        disabled={idx === tasks.length - 1}
                        onClick={() => moveTaskOrder(task.id, 'down')}
                        className={`p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 transition ${
                          idx === tasks.length - 1 ? 'opacity-30 cursor-not-allowed' : ''
                        }`}
                        title="Bajar orden"
                      >
                        <ArrowDown size={13} />
                      </button>
                    </div>

                    {/* Sequential Number & Icon */}
                    <div className="relative">
                      <div className="w-12 h-12 rounded-squircle-md bg-slate-100 border border-slate-200 flex items-center justify-center text-2xl">
                        <AppIcon value={task.iconSvg} fallback="🎯" size={32} />
                      </div>
                      <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-[#1E3A5F] text-white text-[10px] font-bold flex items-center justify-center shadow">
                        {idx + 1}
                      </span>
                    </div>

                    {/* Task Title & Info / Inline Quick Edit */}
                    <div>
                      {editingTaskId === task.id ? (
                        <div className="space-y-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200">
                          <div>
                            <input
                              type="text"
                              aria-label="Editar título"
                              disabled={Boolean(task.masterTaskId)}
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className={`w-full px-2 py-1 text-xs font-bold border rounded-lg ${
                                task.masterTaskId
                                  ? 'bg-slate-200/80 border-slate-300 text-slate-500 cursor-not-allowed'
                                  : 'bg-white border-slate-300 text-[#1E3A5F]'
                              }`}
                            />
                            {task.masterTaskId && (
                              <p className="text-[10px] font-semibold text-slate-500 mt-0.5">
                                🔒 Título vinculado a la Biblioteca (edítalo allí si deseas renombrarla).
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="0"
                              aria-label="Editar puntos"
                              value={editPoints}
                              onChange={(e) => setEditPoints(e.target.value)}
                              className="w-20 px-2 py-1 text-xs font-bold border border-slate-300 rounded-lg"
                            />
                            <input
                              type="text"
                              placeholder="Nota opcional"
                              value={editNote}
                              onChange={(e) => setEditNote(e.target.value)}
                              className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(task)}
                              aria-label="Guardar edición"
                              className="p-1.5 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600"
                            >
                              <Check size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingTaskId(null)}
                              aria-label="Cancelar edición"
                              className="p-1.5 rounded-lg bg-slate-200 text-slate-600 hover:bg-slate-300"
                            >
                              <X size={13} />
                            </button>
                          </div>
                          <label className="flex items-center gap-1.5 text-[11px] font-bold text-amber-900 cursor-pointer pt-0.5">
                            <input
                              type="checkbox"
                              checked={editMandatory}
                              onChange={(e) => setEditMandatory(e.target.checked)}
                              className="accent-amber-500"
                            />
                            <span>📌 Tarea Obligatoria (bloquea canjes hasta aprobar)</span>
                          </label>
                        </div>
                      ) : (
                        <>
                          <h4 className={`font-bold text-base ${isApproved ? 'text-slate-500 line-through' : 'text-[#1E3A5F]'}`}>
                            {task.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span className="font-extrabold text-xs text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                              ⭐ +{task.points} pts
                            </span>
                            {task.isRepairTask ? (
                              <span className="text-[10px] font-extrabold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
                                🛠️ Reparación
                              </span>
                            ) : task.isMandatory ? (
                              <span className="text-[10px] font-extrabold text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded-full">
                                📌 Obligatoria
                              </span>
                            ) : null}
                            {(task.isEphemeral || (!task.masterTaskId && !task.isRepairTask)) && (
                              <span className="text-[10px] font-extrabold text-violet-800 bg-violet-100 border border-violet-200 px-2 py-0.5 rounded-full">
                                ⚡ Solo hoy (Efímera)
                              </span>
                            )}
                            {task.status === 'incomplete_revoked' && (
                              <span className="text-[10px] font-extrabold text-rose-800 bg-rose-100 px-2 py-0.5 rounded-full">
                                ⚠️ Mal realizada / Incompleta
                              </span>
                            )}
                            <span className="text-[11px] text-slate-400 font-semibold">
                              {task.approvalMode === 'kid_request' ? 'Pedir visto bueno' : 'Solo padres'}
                            </span>
                            {task.note && (
                              <button
                                onClick={() => toggleNote(task.id)}
                                className="text-[11px] font-bold text-sky-600 hover:underline flex items-center gap-0.5"
                              >
                                <span>ℹ️ Ver detalle / nota</span>
                                {isExpanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions (Direct Check / Revoke 4-Options / Edit / Delete) */}
                  <div className="flex items-center gap-1.5">
                    {isApproved ? (
                      <button
                        onClick={() => setRevokeModalTask(task)}
                        className="px-3 py-1.5 rounded-squircle-sm text-xs font-bold border-2 bg-emerald-500 text-white border-emerald-600 shadow-sm hover:bg-amber-600 hover:border-amber-700 transition"
                        title="Modificar o deshacer aprobación"
                      >
                        Aprobada ✔️
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          const res = toggleTaskDirectly(task.id);
                          if (res?.ok && res.newStatus === 'approved') {
                            showToast?.({
                              message: `Tarea "${res.taskTitle}" aprobada (+${res.points} pts).`,
                              variant: 'success',
                              onUndo: () => revertDirectApproval(task.id, res.previousStatus, res.previousCompletedAt, res.txId)
                            });
                          }
                        }}
                        className={`px-3 py-1.5 rounded-squircle-sm text-xs font-bold border-2 transition ${
                          isRequested
                            ? 'bg-amber-400 text-amber-900 border-amber-500 shadow-sm animate-pulse'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-emerald-400'
                        }`}
                      >
                        {isRequested ? 'Validar ⏳' : 'Marcar'}
                      </button>
                    )}

                    <button
                      onClick={() => startEdit(task)}
                      className="p-2 rounded-squircle-sm text-slate-400 hover:text-sky-600 hover:bg-sky-50 transition"
                      title="Editar tarea de hoy"
                      aria-label="Editar tarea de hoy"
                    >
                      <Edit2 size={15} />
                    </button>

                    <button
                      onClick={() => removeTaskFromDay(task.id)}
                      className="p-2 rounded-squircle-sm text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="Quitar de hoy"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Note Drawer */}
                {task.note && isExpanded && (
                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-squircle-sm">
                    <p className="font-semibold text-slate-700">Instrucciones:</p>
                    <p className="mt-0.5">{task.note}</p>
                  </div>
                )}
              </GlassCard>
            );
          })
        )}
      </div>

      {/* Modal unificado de 4 opciones ante tarea aprobada mal realizada/incompleta */}
      <RevokeTaskModal
        isOpen={Boolean(revokeModalTask)}
        onClose={() => setRevokeModalTask(null)}
        scope="today"
        dateStr={revokeModalTask?.date}
        childId={activeChildControlId}
        task={revokeModalTask}
      />

    </div>
  );
};
