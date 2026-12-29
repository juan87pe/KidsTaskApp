import React, { useState, useEffect, useMemo } from 'react';
import { Modal } from '../Common/Modal';
import { ChunkyButton } from '../Common/ChunkyButton';
import { useApp } from '../../context/AppContext';
import { AppIcon } from '../Common/AppIcon';
import { Calendar, Check, Search } from 'lucide-react';
import { ScheduleModePicker } from './ScheduleModePicker';
import { shiftDateStr } from '../../utils/dateFormat';

export const AssignMasterTaskModal = ({ isOpen, onClose, targetTask = null, targetChildId, onTriggerDuplicateModal }) => {
  const { data, assignMasterTaskToChild, checkDuplicateForMasterTask, getTodayStr } = useApp();
  const todayDefault = getTodayStr ? getTodayStr() : new Date().toISOString().slice(0, 10);
  const [selectedTaskId, setSelectedTaskId] = useState(targetTask?.id || data.masterTasks[0]?.id || '');
  const [selectedChildId, setSelectedChildId] = useState(targetChildId || data.children[0]?.id || '');
  const [scheduleType, setScheduleType] = useState('today'); // 'today' | 'daily' | 'weekly' | 'specific_date' | 'date_range'
  const [searchQuery, setSearchQuery] = useState('');
  
  // Weekly selection
  const [selectedDays, setSelectedDays] = useState([]);
  // Date and Range selection
  const [specificDate, setSpecificDate] = useState(todayDefault);
  const [startDate, setStartDate] = useState(todayDefault);
  const [endDate, setEndDate] = useState(() => shiftDateStr(todayDefault, 6));

  useEffect(() => {
    if (!isOpen) return;
    if (targetTask?.id) {
      setSelectedTaskId(targetTask.id);
    } else {
      setSelectedTaskId(data.masterTasks[0]?.id || '');
    }
    if (targetChildId) setSelectedChildId(targetChildId);
    setScheduleType('today');
    setSelectedDays([]);
    setSearchQuery('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetTask, targetChildId, isOpen]);

  const filteredMasterTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return data.masterTasks || [];
    return (data.masterTasks || []).filter(mt => (mt.title || '').toLowerCase().includes(q));
  }, [data.masterTasks, searchQuery]);

  if (!isOpen) return null;

  const currentTask = targetTask || data.masterTasks.find(m => m.id === selectedTaskId) || null;
  const child = data.children.find(c => c.id === selectedChildId) || data.children[0];

  const toggleDay = (dayName) => {
    setSelectedDays(prev => 
      prev.includes(dayName) ? prev.filter(d => d !== dayName) : [...prev, dayName]
    );
  };

  const handleAssign = () => {
    if (!currentTask) return;
    let details = '';
    if (scheduleType === 'weekly') {
      details = selectedDays.join(' y ');
    } else if (scheduleType === 'specific_date') {
      details = specificDate;
    } else if (scheduleType === 'date_range') {
      details = `${startDate} al ${endDate}`;
    }

    const willApplyToday = scheduleType === 'today' || scheduleType === 'daily';
    const isDuplicate = checkDuplicateForMasterTask ? checkDuplicateForMasterTask(selectedChildId, currentTask.id) : false;

    if (willApplyToday && isDuplicate && onTriggerDuplicateModal) {
      onClose();
      onTriggerDuplicateModal(selectedChildId, currentTask, scheduleType, details);
      return;
    }

    assignMasterTaskToChild(selectedChildId, currentTask.id, scheduleType, details);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="🚀 Asignar Tarea desde Biblioteca"
      subtitle={
        targetTask
          ? `Configura la asignación de ${currentTask?.title} para ${child?.name}`
          : `Busca y elige una tarea maestra para asignar a ${child?.name}`
      }
    >
      <div className="space-y-4">
        
        {/* Task picker (when opened from Día a Día without targetTask) or fixed summary (from Biblioteca) */}
        {targetTask ? (
          <div className="p-3 rounded-squircle-sm bg-sky-50 border border-sky-200 flex items-center gap-3">
            <AppIcon value={currentTask?.iconSvg} fallback="🎯" size={34} />
            <div>
              <h4 className="font-extrabold text-sm text-[#1E3A5F]">{currentTask?.title}</h4>
              <span className="font-bold text-xs text-amber-700">⭐ +{currentTask?.defaultPoints} pts</span>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <label className="block text-xs font-extrabold text-[#1E3A5F] uppercase">
              Elige la tarea maestra:
            </label>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Buscar tarea maestra"
                placeholder="Buscar tarea en la biblioteca..."
                className="w-full pl-9 pr-3 py-2 rounded-squircle-sm bg-white border-2 border-slate-200 text-xs font-semibold text-[#1E3A5F] focus:border-sky-400 focus:outline-none"
              />
            </div>
            <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
              {filteredMasterTasks.length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-3 bg-slate-50 rounded-squircle-sm border border-dashed border-slate-200">
                  No se encontraron tareas con ese texto.
                </p>
              ) : (
                filteredMasterTasks.map(mt => {
                  const isSelected = selectedTaskId === mt.id;
                  return (
                    <button
                      key={mt.id}
                      type="button"
                      onClick={() => setSelectedTaskId(mt.id)}
                      aria-pressed={isSelected}
                      className={`w-full p-2.5 rounded-squircle-sm border-2 text-left flex items-center justify-between gap-2 transition ${
                        isSelected
                          ? 'border-sky-500 bg-sky-50 text-[#1E3A5F] shadow-sm'
                          : 'border-slate-200 bg-white text-[#1E3A5F] hover:border-sky-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <AppIcon value={mt.iconSvg} fallback="🎯" size={24} />
                        <div className="min-w-0">
                          <span className="font-bold text-xs block truncate">{mt.title}</span>
                          <span className="text-[10px] font-semibold text-amber-700">
                            ⭐ +{mt.defaultPoints} pts{mt.isMandatory ? ' • 🔒 Obligatoria' : ''}
                          </span>
                        </div>
                      </div>
                      {isSelected && <Check size={15} className="text-sky-600 shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Child selector */}
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1.5 uppercase">
            Asignar a:
          </label>
          <div className="grid grid-cols-2 gap-2">
            {data.children.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedChildId(c.id)}
                className={`p-2.5 rounded-squircle-sm border-2 font-bold text-xs flex items-center justify-center gap-2 transition ${
                  selectedChildId === c.id
                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <AppIcon value={c.avatar} fallback="🧒" size={18} />
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Programación Temporal (6 Modalidades [REQ-LIB-005]) */}
        <ScheduleModePicker
          scheduleType={scheduleType}
          onChangeScheduleType={setScheduleType}
          selectedDays={selectedDays}
          onToggleDay={toggleDay}
          specificDate={specificDate}
          onChangeSpecificDate={setSpecificDate}
          startDate={startDate}
          onChangeStartDate={setStartDate}
          endDate={endDate}
          onChangeEndDate={setEndDate}
        />

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-squircle-sm text-xs font-bold text-slate-500 hover:bg-slate-100"
          >
            Cancelar
          </button>
          <ChunkyButton
            variant="sky"
            size="sm"
            onClick={handleAssign}
            className="text-xs font-bold"
          >
            Confirmar Asignación
          </ChunkyButton>
        </div>
      </div>
    </Modal>
  );
};
