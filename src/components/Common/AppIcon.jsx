import React from 'react';
import { getIconEntry } from '../../assets/iconBank';

const SIZE_MAP = {
  xs: { px: 18, text: 'text-sm' },
  sm: { px: 22, text: 'text-base' },
  md: { px: 28, text: 'text-xl' },
  lg: { px: 36, text: 'text-2xl' },
  xl: { px: 44, text: 'text-3xl' },
};

/**
 * Renderizador universal retrocompatible:
 * - Si `value` es una clave registrada (`svg:...`), renderiza su ilustración SVG Kindred Play.
 * - En caso contrario, renderiza el emoji o texto original tal cual.
 */
export const AppIcon = ({
  value,
  fallback = '⭐',
  size = 'md',
  className = '',
  title,
}) => {
  const displayValue = value || fallback;
  const entry = getIconEntry(displayValue);
  const preset = typeof size === 'string' ? SIZE_MAP[size] || SIZE_MAP.md : null;

  if (entry) {
    const dimStyle =
      typeof size === 'number'
        ? { width: size, height: size }
        : size === 'full'
        ? undefined
        : { width: preset.px, height: preset.px };

    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 align-middle leading-none ${
          size === 'full' ? 'w-full h-full' : ''
        } ${className}`}
        style={dimStyle}
        title={title || entry.name}
        role="img"
        aria-label={entry.name}
      >
        {entry.render()}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 align-middle leading-none ${
        preset ? preset.text : ''
      } ${className}`}
      title={title}
    >
      {displayValue}
    </span>
  );
};
