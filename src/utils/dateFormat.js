/**
 * Convierte fechas ISO ('YYYY-MM-DD' o timestamps ISO) al formato visible 'DD-MM-YYYY'.
 * Mantiene sin alterar textos no numéricos (ej. 'Indefinido' o días de la semana).
 */
export function formatDateDisplay(value) {
  if (!value || typeof value !== 'string') return '';
  const trimmed = value.trim();

  // Exact YYYY-MM-DD
  const exactMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (exactMatch) {
    const [, y, m, d] = exactMatch;
    return `${d}-${m}-${y}`;
  }

  // ISO timestamp (convert to local date)
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
    const dt = new Date(trimmed);
    if (!Number.isNaN(dt.getTime())) {
      const dd = String(dt.getDate()).padStart(2, '0');
      const mm = String(dt.getMonth() + 1).padStart(2, '0');
      const yyyy = dt.getFullYear();
      return `${dd}-${mm}-${yyyy}`;
    }
  }

  // Fallback: replace any embedded YYYY-MM-DD (e.g. date ranges "YYYY-MM-DD al YYYY-MM-DD")
  return trimmed.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, '$3-$2-$1');
}

/**
 * Devuelve la fecha local 'YYYY-MM-DD' a partir de un timestamp ISO.
 */
export function getLocalDateFromIso(isoStr) {
  if (!isoStr) return '';
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return '';
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

/**
 * Desplaza una fecha local 'YYYY-MM-DD' en `deltaDays` días sin desfases UTC.
 */
export function shiftDateStr(dateStr, deltaDays) {
  if (!dateStr || typeof dateStr !== 'string') return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return dateStr;
  const [, y, m, d] = match;
  const dt = new Date(Number(y), Number(m) - 1, Number(d) + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}
