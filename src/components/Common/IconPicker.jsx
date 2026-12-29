import React, { useMemo, useState, useCallback } from 'react';
import { Search, X, Sparkles, Smile, Clock } from 'lucide-react';
import {
  CATEGORIES_BY_SCOPE,
  EMOJI_BANK_BY_SCOPE,
  filterIcons,
  getIconEntry,
  getRecentIcons,
  recordRecentIcon,
} from '../../assets/iconBank';
import { AppIcon } from './AppIcon';

/**
 * Selector reutilizable de iconos SVG Kindred Play y emojis retrocompatibles.
 * Incluye categorías por ámbito, múltiples diseños por elemento y buscador de texto.
 */
export const IconPicker = ({
  scope = 'task',
  value,
  onChange,
  label = 'Icono SVG / Emoji:',
  compact = false,
  showCustomEmojiInput = true,
  initialCategory = 'all',
  accentColor = 'sky',
}) => {
  const [mode, setMode] = useState('svg'); // 'svg' | 'recent' | 'emoji'
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState('');
  const [searchAll, setSearchAll] = useState(false);
  const [recentIcons, setRecentIcons] = useState(() => getRecentIcons(scope));

  const handleSelectIcon = useCallback(
    (nextValue) => {
      const updated = recordRecentIcon(scope, nextValue);
      setRecentIcons(updated);
      onChange(nextValue);
    },
    [scope, onChange]
  );

  const categories = CATEGORIES_BY_SCOPE[scope] || CATEGORIES_BY_SCOPE.task;
  const emojis = EMOJI_BANK_BY_SCOPE[scope] || EMOJI_BANK_BY_SCOPE.task;
  const selectedEntry = useMemo(() => getIconEntry(value), [value]);

  const filteredSvgs = useMemo(
    () =>
      filterIcons({
        scope,
        category,
        query,
        searchAllScopes: searchAll && query.trim().length > 0,
      }),
    [scope, category, query, searchAll]
  );

  // Detectar grupos con más de 1 variante para mostrar el indicador numérico (1, 2, 3)
  const groupCounts = useMemo(() => {
    const counts = {};
    filteredSvgs.forEach((item) => {
      counts[item.group] = (counts[item.group] || 0) + 1;
    });
    return counts;
  }, [filteredSvgs]);

  const activeRing =
    accentColor === 'amber'
      ? 'border-amber-500 bg-amber-100 ring-2 ring-amber-300/70 scale-105 shadow-sm'
      : 'border-[#1E3A5F] bg-sky-100 ring-2 ring-sky-300/70 scale-105 shadow-sm';

  const activeTab =
    accentColor === 'amber'
      ? 'bg-amber-400 text-amber-950 border-amber-500'
      : 'bg-[#1E3A5F] text-white border-[#1E3A5F]';

  return (
    <div className="space-y-2">
      {/* Encabezado con vista previa y selector de modo */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-extrabold text-[#1E3A5F] uppercase">
          {label}
        </label>

        <div className="inline-flex rounded-full bg-slate-100 p-0.5 border border-slate-200">
          <button
            type="button"
            onClick={() => setMode('svg')}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold flex items-center gap-1 transition ${
              mode === 'svg'
                ? 'bg-white text-[#1E3A5F] shadow-sm'
                : 'text-slate-500 hover:text-[#1E3A5F]'
            }`}
          >
            <Sparkles size={11} />
            <span>SVG</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRecentIcons(getRecentIcons(scope));
              setMode('recent');
            }}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold flex items-center gap-1 transition ${
              mode === 'recent'
                ? 'bg-white text-[#1E3A5F] shadow-sm'
                : 'text-slate-500 hover:text-[#1E3A5F]'
            }`}
          >
            <Clock size={11} />
            <span>Recientes</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('emoji')}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold flex items-center gap-1 transition ${
              mode === 'emoji'
                ? 'bg-white text-[#1E3A5F] shadow-sm'
                : 'text-slate-500 hover:text-[#1E3A5F]'
            }`}
          >
            <Smile size={11} />
            <span>Emojis</span>
          </button>
        </div>
      </div>

      {/* Vista previa del icono actual + campo de emoji personalizado */}
      <div className="flex items-center gap-2 p-2 rounded-squircle-sm bg-slate-50 border border-slate-200">
        <div className="w-10 h-10 rounded-squircle-sm bg-white border-2 border-slate-200 flex items-center justify-center shrink-0 shadow-sm">
          <AppIcon value={value} size={32} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold text-[#1E3A5F] truncate">
            {selectedEntry ? selectedEntry.name : 'Icono emoji actual'}
          </p>
          <p className="text-[10px] text-slate-500 font-semibold truncate">
            {selectedEntry
              ? `Ilustración Kindred Play • Diseño ${selectedEntry.variant}`
              : 'Compatible con emojis y texto personalizado'}
          </p>
        </div>
        {showCustomEmojiInput && (
          <input
            type="text"
            aria-label="Icono personalizado"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className="w-12 h-9 rounded-squircle-sm bg-white border-2 border-slate-200 text-center text-base focus:border-amber-400 focus:outline-none shrink-0"
            title="Escribe cualquier emoji personalizado o clave svg:"
            placeholder="😀"
          />
        )}
      </div>

      {mode === 'svg' ? (
        <div className="space-y-2">
          {/* Buscador por texto */}
          <div className="relative">
            <Search
              size={14}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              aria-label="Buscar icono SVG"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar icono... (ej. dientes, mando, cine, león)"
              className="w-full pl-8 pr-8 py-1.5 rounded-squircle-sm bg-white border-2 border-slate-200 text-xs font-semibold text-[#1E3A5F] placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda de icono"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Filtro por categorías (solo si no busca en todo el banco) */}
          {categories.length > 1 && !(searchAll && query.trim()) && (
            <div className="flex flex-wrap gap-1">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border transition flex items-center gap-1 ${
                    category === cat.id
                      ? activeTab
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Opción de búsqueda global cuando hay texto */}
          {query.trim().length > 0 && (
            <label className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={searchAll}
                onChange={(e) => setSearchAll(e.target.checked)}
                className="accent-[#1E3A5F] rounded"
              />
              <span>Buscar también en otras categorías (tareas, premios, rutinas, avatares)</span>
            </label>
          )}

          {/* Rejilla de ilustraciones SVG */}
          {filteredSvgs.length === 0 ? (
            <div className="p-3 text-center rounded-squircle-sm bg-slate-50 border border-dashed border-slate-200 space-y-1">
              <p className="text-xs font-bold text-slate-500">
                No se encontraron iconos para "{query}".
              </p>
              {!searchAll && query.trim() && (
                <button
                  type="button"
                  onClick={() => setSearchAll(true)}
                  className="text-[11px] font-extrabold text-sky-700 hover:underline"
                >
                  Buscar en todo el banco de iconos
                </button>
              )}
            </div>
          ) : (
            <div
              className={`grid grid-cols-6 sm:grid-cols-7 gap-1.5 overflow-y-auto pr-1 ${
                compact ? 'max-h-36' : 'max-h-48'
              }`}
            >
              {filteredSvgs.map((item) => {
                const isSelected = value === item.id;
                const hasVariants = groupCounts[item.group] > 1;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectIcon(item.id)}
                    title={`${item.name}${hasVariants ? ` (Diseño ${item.variant})` : ''}`}
                    aria-label={item.name}
                    aria-pressed={isSelected}
                    className={`relative aspect-square rounded-squircle-sm p-1 flex items-center justify-center border-2 transition ${
                      isSelected
                        ? activeRing
                        : 'border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/40'
                    }`}
                  >
                    {item.render()}
                    {hasVariants && (
                      <span className="absolute -bottom-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#1E3A5F] text-white text-[8px] font-extrabold flex items-center justify-center leading-none border border-white">
                        {item.variant}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : mode === 'recent' ? (
        /* Pestaña de iconos recientes guardados localmente */
        recentIcons.length === 0 ? (
          <div className="p-3 text-center rounded-squircle-sm bg-slate-50 border border-dashed border-slate-200">
            <p className="text-xs font-bold text-slate-500">
              Aún no hay iconos recientes en esta sección.
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Los que elijas aparecerán aquí para reutilizarlos rápido.
            </p>
          </div>
        ) : (
          <div
            className={`grid grid-cols-6 sm:grid-cols-7 gap-1.5 overflow-y-auto pr-1 ${
              compact ? 'max-h-32' : 'max-h-40'
            }`}
          >
            {recentIcons.map((rec) => {
              const entry = getIconEntry(rec);
              const isSelected = value === rec;
              return (
                <button
                  key={rec}
                  type="button"
                  onClick={() => handleSelectIcon(rec)}
                  title={entry ? entry.name : `Emoji ${rec}`}
                  aria-label={entry ? `Reciente ${entry.name}` : `Reciente ${rec}`}
                  aria-pressed={isSelected}
                  className={`aspect-square rounded-squircle-sm p-1 flex items-center justify-center border-2 transition ${
                    isSelected
                      ? activeRing
                      : 'border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/40'
                  }`}
                >
                  <AppIcon value={rec} size={28} />
                </button>
              );
            })}
          </div>
        )
      ) : (
        /* Pestaña de emojis clásicos ampliados */
        <div
          className={`flex flex-wrap gap-1.5 overflow-y-auto pr-1 ${
            compact ? 'max-h-32' : 'max-h-40'
          }`}
        >
          {emojis.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => handleSelectIcon(em)}
              aria-label={`Emoji ${em}`}
              className={`w-9 h-9 rounded-squircle-sm text-lg flex items-center justify-center border-2 transition ${
                value === em
                  ? activeRing
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              {em}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
