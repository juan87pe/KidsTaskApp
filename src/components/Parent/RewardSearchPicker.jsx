import React, { useState, useMemo } from 'react';
import { Search, Lock, Check } from 'lucide-react';
import { AppIcon } from '../Common/AppIcon';

export const RewardSearchPicker = ({
  rewards = [],
  childrenList = [],
  mode = 'single', // 'single' | 'multi'
  selectedIds = [],
  onChangeSelectedIds,
  disableLocked = true,
  lockedBadgeText = 'Bloqueado',
  lockedHintText = 'Desbloquéalo primero en Premios',
  searchPlaceholder = 'Buscar premio por nombre...'
}) => {
  const [query, setQuery] = useState('');

  const filteredRewards = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return rewards;
    return rewards.filter(r => (r.title || '').toLowerCase().includes(normalized));
  }, [rewards, query]);

  const getRecipientLabel = (reward) => {
    const avail = Array.isArray(reward.availableFor) ? reward.availableFor[0] : reward.availableFor;
    if (!avail || avail === 'all') return 'Todos';
    return childrenList.find(c => c.id === avail)?.name || 'Hijo específico';
  };

  const handleToggle = (reward) => {
    if (disableLocked && reward.isLocked) return;
    if (mode === 'single') {
      onChangeSelectedIds([reward.id]);
      return;
    }
    if (selectedIds.includes(reward.id)) {
      onChangeSelectedIds(selectedIds.filter(id => id !== reward.id));
    } else {
      onChangeSelectedIds([...selectedIds, reward.id]);
    }
  };

  const hasLockedInList = rewards.some(r => r.isLocked);

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label="Buscar premio"
          className="w-full pl-9 pr-3 py-2 rounded-squircle-sm bg-white border-2 border-slate-200 text-xs font-semibold text-[#1E3A5F] focus:border-sky-400 focus:outline-none"
        />
      </div>

      {hasLockedInList && disableLocked && (
        <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-squircle-sm px-2.5 py-1.5 flex items-center gap-1.5">
          <Lock size={12} className="shrink-0" />
          <span>{lockedHintText}</span>
        </p>
      )}

      <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
        {filteredRewards.length === 0 ? (
          <p className="text-xs text-slate-400 italic text-center py-4 bg-slate-50 rounded-squircle-sm border border-dashed border-slate-200">
            {rewards.length === 0
              ? 'No hay premios creados en el catálogo todavía.'
              : 'No se encontraron premios con ese texto.'}
          </p>
        ) : (
          filteredRewards.map(reward => {
            const isLocked = Boolean(reward.isLocked);
            const isDisabled = disableLocked && isLocked;
            const isSelected = selectedIds.includes(reward.id);

            return (
              <button
                key={reward.id}
                type="button"
                disabled={isDisabled}
                aria-pressed={mode === 'single' ? isSelected : undefined}
                aria-checked={mode === 'multi' ? isSelected : undefined}
                role={mode === 'multi' ? 'checkbox' : undefined}
                onClick={() => handleToggle(reward)}
                className={`w-full p-2.5 rounded-squircle-sm border-2 text-left flex items-center justify-between gap-2.5 transition ${
                  isDisabled
                    ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-75'
                    : isSelected
                    ? mode === 'multi'
                      ? 'bg-rose-50 border-rose-400 text-[#1E3A5F] shadow-sm'
                      : 'bg-purple-50 border-purple-500 text-[#1E3A5F] shadow-sm'
                    : 'bg-white border-slate-200 text-[#1E3A5F] hover:border-sky-300 hover:bg-sky-50/40'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {mode === 'multi' && (
                    <span
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                        isDisabled
                          ? 'bg-slate-200 border-slate-300 text-slate-400'
                          : isSelected
                          ? 'bg-rose-500 border-rose-600 text-white'
                          : 'bg-white border-slate-300'
                      }`}
                    >
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </span>
                  )}

                  <AppIcon value={reward.iconSvg} fallback="🎁" size={26} />

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`font-bold text-xs truncate ${isDisabled ? 'text-slate-500' : 'text-[#1E3A5F]'}`}>
                        {reward.title}
                      </span>
                      {isLocked && (
                        <span className="text-[10px] font-extrabold bg-rose-100 text-rose-700 border border-rose-200 px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5">
                          <Lock size={10} /> {lockedBadgeText}
                        </span>
                      )}
                    </div>
                    <span className={`text-[10px] font-semibold block ${isDisabled ? 'text-slate-400' : 'text-slate-500'}`}>
                      ⭐ {reward.pointsCost} pts • {getRecipientLabel(reward)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
