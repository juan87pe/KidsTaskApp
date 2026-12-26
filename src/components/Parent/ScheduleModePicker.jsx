import React from 'react';
import { Check } from 'lucide-react';

const DAYS_LIST = [
  { key: 'Lunes', label: 'L', name: 'Lunes' },
  { key: 'Martes', label: 'M', name: 'Martes' },
  { key: 'Miércoles', label: 'X', name: 'Miércoles' },
  { key: 'Jueves', label: 'J', name: 'Jueves' },
  { key: 'Viernes', label: 'V', name: 'Viernes' },
  { key: 'Sábado', label: 'S', name: 'Sábado' },
  { key: 'Domingo', label: 'D', name: 'Domingo' }
];

const SCHEDULE_OPTIONS = [
  { id: 'today', title: '🔘 Para el Día Actual (Hoy)', desc: 'Se inyecta de inmediato a la lista de hoy' },
  { id: 'daily', title: '⚪ Diaria Continua', desc: 'Aparece todos los días recurrentemente' },
  { id: 'weekdays', title: '⚪ Lunes a Viernes', desc: 'Días escolares de lunes a viernes' },
  { id: 'weekly', title: '⚪ Semanal / Días Fijos', desc: 'Días seleccionados de cada semana' },
  { id: 'specific_date', title: '⚪ Fecha Específica', desc: 'Para un evento puntual o día futuro' },
  { id: 'date_range', title: '⚪ Rango de Fechas / Período', desc: 'Válido entre dos fechas determinadas' }
];

export const ScheduleModePicker = ({
  scheduleType,
  onChangeScheduleType,
  selectedDays = [],
  onToggleDay,
  specificDate,
  onChangeSpecificDate,
  startDate,
  onChangeStartDate,
  endDate,
  onChangeEndDate
}) => {
  return (
    <div>
      <label className="block text-xs font-extrabold text-[#1E3A5F] mb-1.5 uppercase">
        Modalidad de Programación:
      </label>
      <div className="space-y-1.5">
        {SCHEDULE_OPTIONS.map(opt => (
          <div key={opt.id} className="space-y-1.5">
            <button
              type="button"
              onClick={() => onChangeScheduleType(opt.id)}
              className={`w-full p-2.5 rounded-squircle-sm border-2 text-left transition flex items-center justify-between ${
                scheduleType === opt.id
                  ? 'border-sky-400 bg-sky-50 text-sky-950 font-bold'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <div>
                <span className="text-xs block font-bold">{opt.title}</span>
                <span className="text-[10px] text-slate-500 font-normal">{opt.desc}</span>
              </div>
              {scheduleType === opt.id && <Check size={16} className="text-sky-600" />}
            </button>

            {scheduleType === 'weekly' && opt.id === 'weekly' && (
              <div className="p-3 bg-white rounded-squircle-sm border border-sky-200 ml-2 space-y-2">
                <span className="text-[11px] font-bold text-slate-600 block">Elige los días de la semana:</span>
                <div className="flex gap-1.5">
                  {DAYS_LIST.map(d => {
                    const isSelected = selectedDays.includes(d.name);
                    return (
                      <button
                        key={d.key}
                        type="button"
                        onClick={() => onToggleDay(d.name)}
                        className={`w-8 h-8 rounded-full text-xs font-bold transition flex items-center justify-center border-2 ${
                          isSelected
                            ? 'bg-sky-500 border-sky-600 text-white shadow-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                        title={d.name}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-bold text-sky-700 block">
                  Seleccionados: {selectedDays.length ? selectedDays.join(', ') : 'Ninguno'}
                </span>
              </div>
            )}

            {scheduleType === 'specific_date' && opt.id === 'specific_date' && (
              <div className="p-3 bg-white rounded-squircle-sm border border-sky-200 ml-2">
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Fecha programada:</label>
                <input
                  type="date"
                  value={specificDate}
                  onChange={(e) => onChangeSpecificDate(e.target.value)}
                  className="p-2 text-xs font-bold rounded border border-slate-300"
                />
              </div>
            )}

            {scheduleType === 'date_range' && opt.id === 'date_range' && (
              <div className="p-3 bg-white rounded-squircle-sm border border-sky-200 ml-2 flex items-center gap-2">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 block">Desde:</span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => onChangeStartDate(e.target.value)}
                    className="p-1.5 text-xs font-bold rounded border border-slate-300"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 block">Hasta:</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => onChangeEndDate(e.target.value)}
                    className="p-1.5 text-xs font-bold rounded border border-slate-300"
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
