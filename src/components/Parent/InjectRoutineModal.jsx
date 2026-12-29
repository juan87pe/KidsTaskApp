import React, { useState, useEffect } from 'react';
import { Modal } from '../Common/Modal';
import { ChunkyButton } from '../Common/ChunkyButton';
import { ScheduleModePicker } from './ScheduleModePicker';
import { useApp } from '../../context/AppContext';
import { AppIcon } from '../Common/AppIcon';
import { Check } from 'lucide-react';
import { shiftDateStr } from '../../utils/dateFormat';

export const InjectRoutineModal = ({ isOpen, onClose, targetChildId, onTriggerDuplicateModal, initialRoutineId }) => {
  const { data, checkDuplicatesForRoutine, injectRoutine, shouldScheduleApplyOnDate, getTodayStr } = useApp();
  const todayDefault = getTodayStr ? getTodayStr() : new Date().toISOString().slice(0, 10);
  const [selectedRoutineId, setSelectedRoutineId] = useState(initialRoutineId || data.masterRoutines[0]?.id || '');
  const [selectedChildId, setSelectedChildId] = useState(targetChildId || data.children[0]?.id || '');
  const [scheduleType, setScheduleType] = useState('today');
  const [selectedDays, setSelectedDays] = useState([]);
  const [specificDate, setSpecificDate] = useState(todayDefault);
  const [startDate, setStartDate] = useState(todayDefault);
  const [endDate, setEndDate] = useState(() => shiftDateStr(todayDefault, 6));

  useEffect(() => {
    if (!isOpen) return;
    if (initialRoutineId) setSelectedRoutineId(initialRoutineId);
    if (targetChildId) setSelectedChildId(targetChildId);
    setScheduleType('today');
    setSelectedDays([]);
  }, [initialRoutineId, targetChildId, isOpen]);

  if (!isOpen) return null;

  const child = data.children.find(c => c.id === selectedChildId) || data.children[0];

  const toggleDay = (dayName) => {
    setSelectedDays(prev =>
      prev.includes(dayName) ? prev.filter(d => d !== dayName) : [...prev, dayName]
    );
  };

  const handleInject = () => {
    let details = '';
    if (scheduleType === 'weekly') {
      details = selectedDays.join(' y ');
    } else if (scheduleType === 'specific_date') {
      details = specificDate;
    } else if (scheduleType === 'date_range') {
      details = `${startDate} al ${endDate}`;
    }

    const todayStr = getTodayStr ? getTodayStr() : new Date().toISOString().slice(0, 10);
    const willApplyToday = shouldScheduleApplyOnDate
      ? shouldScheduleApplyOnDate({ scheduleType, scheduleDetails: details || (scheduleType === 'today' ? todayStr : '') }, todayStr)
      : scheduleType === 'today' || scheduleType === 'daily';

    const dups = willApplyToday ? checkDuplicatesForRoutine(selectedChildId, selectedRoutineId) : [];
    if (willApplyToday && dups.length > 0 && onTriggerDuplicateModal) {
      // Trigger prevention duplicate modal preserving selected schedule
      onTriggerDuplicateModal(selectedChildId, selectedRoutineId, dups, scheduleType, details);
      onClose();
    } else {
      injectRoutine(selectedChildId, selectedRoutineId, false, scheduleType, details);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="🚀 Inyectar Rutina a la Jornada"
      subtitle={`Carga o programa la secuencia de tareas para ${child.name}`}
    >
      <div className="space-y-4">
        
        {/* Child selector */}
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1.5 uppercase">
            Hijo Destinatario:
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

        {/* Routine selection */}
        <div>
          <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1.5 uppercase">
            Selecciona la Plantilla de Rutina:
          </label>
          <div className="space-y-2">
            {data.masterRoutines.map(r => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRoutineId(r.id)}
                className={`w-full p-3 rounded-squircle-sm border-2 text-left transition flex items-center justify-between ${
                  selectedRoutineId === r.id
                    ? 'border-amber-400 bg-amber-50 text-amber-950 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <AppIcon value={r.icon} fallback="🚀" size={28} />
                  <div>
                    <h4 className="font-extrabold text-sm text-[#1E3A5F]">{r.title}</h4>
                    <p className="text-[11px] text-slate-500 font-semibold">{r.tasks.length} tareas secuenciales</p>
                  </div>
                </div>

                {selectedRoutineId === r.id && (
                  <Check size={18} className="text-amber-600" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Programación Temporal (6 Modalidades [REQ-LIB-009]) */}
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
            variant="gold"
            size="sm"
            onClick={handleInject}
            className="text-xs font-bold"
          >
            {scheduleType === 'today' ? 'Inyectar Rutina 🚀' : 'Programar Rutina 📅'}
          </ChunkyButton>
        </div>

      </div>
    </Modal>
  );
};
