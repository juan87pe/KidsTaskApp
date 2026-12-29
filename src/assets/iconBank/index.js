import { TASK_CATEGORIES, TASK_ICONS } from './tasksIcons';
import { REWARD_CATEGORIES, REWARD_ICONS } from './rewardsIcons';
import { ROUTINE_CATEGORIES, ROUTINE_ICONS } from './routinesIcons';
import {
  CHILD_AVATAR_CATEGORIES,
  TUTOR_AVATAR_CATEGORIES,
  CHILD_AVATAR_ICONS,
  TUTOR_AVATAR_ICONS,
} from './avatarsIcons';

export const ALL_SVG_ICONS = [
  ...TASK_ICONS,
  ...REWARD_ICONS,
  ...ROUTINE_ICONS,
  ...CHILD_AVATAR_ICONS,
  ...TUTOR_AVATAR_ICONS,
];

export const SVG_ICON_MAP = Object.fromEntries(
  ALL_SVG_ICONS.map((item) => [item.id, item])
);

export const CATEGORIES_BY_SCOPE = {
  task: TASK_CATEGORIES,
  reward: REWARD_CATEGORIES,
  routine: ROUTINE_CATEGORIES,
  avatar_child: CHILD_AVATAR_CATEGORIES,
  avatar_tutor: TUTOR_AVATAR_CATEGORIES,
};

export const ICONS_BY_SCOPE = {
  task: TASK_ICONS,
  reward: REWARD_ICONS,
  routine: ROUTINE_ICONS,
  avatar_child: CHILD_AVATAR_ICONS,
  avatar_tutor: TUTOR_AVATAR_ICONS,
};

/** Colección ampliada de emojis retrocompatibles por ámbito */
export const EMOJI_BANK_BY_SCOPE = {
  task: [
    '🛏️', '🪥', '🚿', '🛁', '🧼', '🫧', '💇', '🧴',
    '📚', '📖', '📝', '✏️', '🎒', '🎨', '🖌️', '🎸', '🎵',
    '🧸', '🧱', '👕', '🧥', '👟', '🪑', '🧹', '🧽', '♻️', '🗑️', '🍽️', '🥣', '🧺',
    '🐕', '🐱', '🐠', '🐾', '🌱', '💧', '🥦', '🍎', '🥕', '😴', '🏃', '💪',
    '💛', '🤝', '😊', '🌟', '⭐', '🎯', '✨', '🏊‍♂️',
    '👔', '🎀', '🍱', '🥪', '🚪', '📵', '⏹️', '🔋', '🔌', '👀', '🌿', '🥋', '🎹', '🎻',
  ],
  reward: [
    '🎮', '🕹️', '📱', '📺', '▶️', '🎧', '💻',
    '⚽', '🏀', '🎾', '🚲', '🛹', '🏊', '🥽',
    '🎲', '♟️', '🧱', '🧩', '🃏', '🎨', '✈️',
    '🪙', '🐷', '💰', '💵', '👛', '🎟️', '🎫',
    '🎁', '🎉', '🍦', '🧁', '🍕', '🍔', '🏆', '🏅',
    '🍿', '🎬', '🎡', '🎪', '🏖️', '⛺', '🌳', '🎳',
    '🌙', '👑', '💛', '📚',
    '🏰', '🎶', '🎤', '🦸', '📰', '📘', '🔖', '🛍️', '📗', '🛡️', '💺', '🥇', '🪄',
  ],
  routine: [
    '🌅', '☀️', '🌤️', '⏰', '⏱️', '🎒', '🏡', '📚', '💡',
    '🌙', '🌜', '🌠', '📖', '😴', '🗓️', '📋', '🧳', '🚀', '✨', '⭐',
  ],
  avatar_child: [
    '🦁', '🦄', '🐼', '🦊', '🐯', '🐬', '🐳', '🦖', '🦕',
    '🐱', '🐶', '🐰', '🐻', '🐨', '🐸', '🐧', '🚀', '🧑‍🚀',
    '🤖', '⭐', '🌈', '👑', '⚡', '⚽', '🎨', '🎮',
    '🦋', '🦉', '🐇', '🩰', '🏅',
  ],
  avatar_tutor: [
    '👨', '👩', '🧑', '🧔', '👵', '👴', '👩‍🦰', '👨‍🦱', '🧑‍🏫', '💛', '🌟',
  ],
};

/** Normaliza texto eliminando tildes y pasando a minúsculas para búsquedas */
export const normalizeSearchText = (str = '') =>
  String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

export const isSvgIconId = (value) =>
  typeof value === 'string' && value.startsWith('svg:') && Boolean(SVG_ICON_MAP[value]);

export const getIconEntry = (value) =>
  typeof value === 'string' ? SVG_ICON_MAP[value] || null : null;

/**
 * Devuelve una etiqueta de texto plano apta para elementos HTML `<option>`
 * (que no admiten SVG inline). Si es un emoji, lo devuelve intacto.
 */
export const getIconLabel = (value, fallback = '⭐') => {
  if (!value) return fallback;
  const entry = getIconEntry(value);
  if (entry) {
    // Asegurar que no sea un string erróneo como 'popsicle'
    if (entry.fallbackEmoji && entry.fallbackEmoji.length <= 4) {
      return entry.fallbackEmoji;
    }
    return fallback;
  }
  return value;
};

/** Filtra iconos SVG del ámbito indicado por categoría y texto de búsqueda */
export const filterIcons = ({
  scope = 'task',
  category = 'all',
  query = '',
  searchAllScopes = false,
}) => {
  const source = searchAllScopes ? ALL_SVG_ICONS : ICONS_BY_SCOPE[scope] || TASK_ICONS;
  const q = normalizeSearchText(query);

  return source.filter((item) => {
    if (!searchAllScopes && category && category !== 'all' && item.category !== category) {
      return false;
    }
    if (!q) return true;
    const haystack = normalizeSearchText(
      `${item.name} ${item.category} ${item.group} ${item.keywords}`
    );
    return haystack.includes(q);
  });
};

const RECENT_ICONS_STORAGE_KEY = 'kidstaskapp_recent_icons_v1';
const MAX_RECENT_PER_SCOPE = 12;

/** Lee los iconos recientes guardados localmente por ámbito (sin afectar Firestore) */
export const getRecentIcons = (scope = 'task') => {
  try {
    const raw = window.localStorage.getItem(RECENT_ICONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed?.[scope]) ? parsed[scope] : [];
    return list.filter((v) => typeof v === 'string' && v.trim().length > 0);
  } catch {
    return [];
  }
};

/** Registra un icono como reciente para el ámbito dado */
export const recordRecentIcon = (scope = 'task', value) => {
  if (!value || typeof value !== 'string') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_ICONS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const prev = Array.isArray(parsed?.[scope]) ? parsed[scope] : [];
    const next = [value, ...prev.filter((item) => item !== value)].slice(0, MAX_RECENT_PER_SCOPE);
    window.localStorage.setItem(
      RECENT_ICONS_STORAGE_KEY,
      JSON.stringify({ ...parsed, [scope]: next })
    );
    return next;
  } catch {
    return [];
  }
};
