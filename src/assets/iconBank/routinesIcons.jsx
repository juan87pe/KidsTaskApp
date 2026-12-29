import React from 'react';
import { KP, KpSvg, Sparkle } from './svgPrimitives';

export const ROUTINE_CATEGORIES = [
  { id: 'all', label: 'Todas', emoji: '✨' },
  { id: 'manana', label: 'Mañana', emoji: '🌅' },
  { id: 'tarde', label: 'Tarde y Colegio', emoji: '☀️' },
  { id: 'noche', label: 'Noche', emoji: '🌙' },
  { id: 'especial', label: 'Fin de Semana', emoji: '🚀' },
];

export const ROUTINE_ICONS = [
  // === MAÑANA ===
  {
    id: 'svg:amanecer-1',
    scope: 'routine',
    category: 'manana',
    group: 'amanecer',
    variant: 1,
    name: 'Amanecer brillante',
    keywords: 'mañana amanecer sol despertar rutina inicio dia',
    fallbackEmoji: '🌅',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M16 40C16 31 23 24 32 24C41 24 48 31 48 40H16Z" fill={KP.amber} />
        <path d="M32 12V18M16 20L20 24M48 20L44 24M10 34H14M50 34H54" stroke={KP.amber} strokeWidth="3.2" />
        <path d="M12 40H52" strokeWidth="3" />
        <path d="M18 47H46" stroke={KP.skyD} strokeWidth="3" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:amanecer-2',
    scope: 'routine',
    category: 'manana',
    group: 'amanecer',
    variant: 2,
    name: 'Sol sonriente',
    keywords: 'sol mañana energia dia alegre rutina',
    fallbackEmoji: '☀️',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <circle cx="32" cy="32" r="13" fill={KP.sun} />
        <path d="M32 10V15M32 49V54M10 32H15M49 32H54M17 17L20 20M44 44L47 47M47 17L44 20M20 44L17 47" stroke={KP.amber} strokeWidth="3.4" />
        <circle cx="28" cy="30" r="1.8" fill={KP.ink} stroke="none" />
        <circle cx="36" cy="30" r="1.8" fill={KP.ink} stroke="none" />
        <path d="M28 36C30 39 34 39 36 36" fill="none" strokeWidth="2.4" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:amanecer-3',
    scope: 'routine',
    category: 'manana',
    group: 'amanecer',
    variant: 3,
    name: 'Sol y nubes',
    keywords: 'mañana sol nubes cielo rutina dia',
    fallbackEmoji: '🌤️',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <circle cx="38" cy="24" r="10" fill={KP.amber} />
        <path d="M18 44H42C47 44 50 40 49 36C48 32 44 30 40 31C38 25 31 23 26 27C22 27 19 30 19 34C14 35 13 44 18 44Z" fill={KP.white} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:despertador-1',
    scope: 'routine',
    category: 'manana',
    group: 'despertador',
    variant: 1,
    name: 'Despertador clásico',
    keywords: 'despertador reloj alarma mañana hora rutina',
    fallbackEmoji: '⏰',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <circle cx="17" cy="18" r="6" fill={KP.gold} />
        <circle cx="47" cy="18" r="6" fill={KP.gold} />
        <circle cx="32" cy="35" r="16" fill={KP.coralL} />
        <circle cx="32" cy="35" r="11" fill={KP.white} />
        <path d="M32 28V35L37 38" fill="none" strokeWidth="2.8" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:despertador-2',
    scope: 'routine',
    category: 'manana',
    group: 'despertador',
    variant: 2,
    name: 'Reloj energía',
    keywords: 'reloj mañana puntualidad alarma rutina',
    fallbackEmoji: '⏱️',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="27" y="10" width="10" height="5" rx="2" fill={KP.amber} />
        <circle cx="32" cy="34" r="16" fill={KP.white} />
        <path d="M32 22V34L41 34" fill="none" stroke={KP.green} strokeWidth="3.2" />
        <Sparkle x={49} y={17} r={4} />
      </KpSvg>
    ),
  },

  // === TARDE Y COLEGIO ===
  {
    id: 'svg:tarde-1',
    scope: 'routine',
    category: 'tarde',
    group: 'tarde',
    variant: 1,
    name: 'Tarde escolar',
    keywords: 'tarde colegio regreso escuela mochila rutina',
    fallbackEmoji: '🎒',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <circle cx="46" cy="17" r="6" fill={KP.sun} />
        <rect x="15" y="21" width="28" height="30" rx="9" fill={KP.skyD} />
        <rect x="20" y="34" width="18" height="12" rx="4" fill={KP.gold} />
        <path d="M23 21V17C23 14 26 13 29 13C32 13 35 14 35 17V21" fill="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:tarde-2',
    scope: 'routine',
    category: 'tarde',
    group: 'tarde',
    variant: 2,
    name: 'Casa y merienda',
    keywords: 'tarde casa regreso merienda rutina hogar',
    fallbackEmoji: '🏡',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M12 31L32 14L52 31" fill={KP.coralL} />
        <rect x="17" y="30" width="30" height="20" rx="4" fill={KP.honey} />
        <rect x="27" y="37" width="10" height="13" rx="2" fill={KP.sky} />
        <circle cx="32" cy="24" r="3" fill={KP.sun} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:estudio-rut-1',
    scope: 'routine',
    category: 'tarde',
    group: 'estudio-rut',
    variant: 1,
    name: 'Hora de estudiar',
    keywords: 'tarde estudio deberes reloj tarea rutina',
    fallbackEmoji: '📚',
    render: () => (
      <KpSvg bg={KP.honey}>
        <rect x="14" y="27" width="28" height="22" rx="4" fill={KP.sky} />
        <rect x="18" y="33" width="20" height="10" rx="2" fill={KP.white} stroke="none" />
        <circle cx="44" cy="22" r="10" fill={KP.sun} />
        <path d="M44 17V22L48 24" fill="none" strokeWidth="2.4" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:estudio-rut-2',
    scope: 'routine',
    category: 'tarde',
    group: 'estudio-rut',
    variant: 2,
    name: 'Lámpara escritorio',
    keywords: 'lampara tarde noche deberes estudio rutina',
    fallbackEmoji: '💡',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M22 48H42M32 48V34" strokeWidth="3.5" />
        <path d="M18 32L24 14H40L46 32H18Z" fill={KP.sun} />
        <circle cx="32" cy="36" r="4" fill={KP.amber} stroke="none" />
      </KpSvg>
    ),
  },

  // === NOCHE ===
  {
    id: 'svg:noche-1',
    scope: 'routine',
    category: 'noche',
    group: 'noche',
    variant: 1,
    name: 'Luna y estrellas',
    keywords: 'noche luna dormir descanso estrellas rutina',
    fallbackEmoji: '🌙',
    render: () => (
      <KpSvg bg={KP.ink}>
        <path d="M39 14C26 15 18 24 20 36C21 45 30 51 40 49C32 46 28 38 29 30C30 23 34 17 39 14Z" fill={KP.sun} stroke={KP.white} />
        <Sparkle x={46} y={22} r={4.5} fill={KP.gold} />
        <Sparkle x={44} y={36} r={3} fill={KP.sky} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:noche-2',
    scope: 'routine',
    category: 'noche',
    group: 'noche',
    variant: 2,
    name: 'Luna en la nube',
    keywords: 'noche luna nube sueño dormir rutina',
    fallbackEmoji: '🌜',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M37 14C28 15 22 22 23 31C24 37 29 41 35 41C29 37 28 29 32 22C33 19 35 16 37 14Z" fill={KP.gold} />
        <path d="M18 47H44C49 47 51 43 50 39C49 36 45 34 42 35C40 31 35 30 31 33C27 33 24 36 24 39C18 39 15 43 18 47Z" fill={KP.white} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:noche-3',
    scope: 'routine',
    category: 'noche',
    group: 'noche',
    variant: 3,
    name: 'Estrella fugaz',
    keywords: 'estrella fugaz noche deseo dormir rutina',
    fallbackEmoji: '🌠',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <path d="M13 44Q24 38 35 28" stroke={KP.skyD} strokeWidth="5" fill="none" />
        <path d="M15 35Q24 31 32 24" stroke={KP.gold} strokeWidth="3.5" fill="none" />
        <path d="M40 14L43 21L51 22L45 27L47 35L40 31L33 35L35 27L29 22L37 21L40 14Z" fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cuento-1',
    scope: 'routine',
    category: 'noche',
    group: 'cuento',
    variant: 1,
    name: 'Cuento de dormir',
    keywords: 'cuento libro noche dormir leer rutina',
    fallbackEmoji: '📖',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M12 24C20 22 27 23 32 27V49C27 45 20 44 12 46V24Z" fill={KP.white} />
        <path d="M52 24C44 22 37 23 32 27V49C37 45 44 44 52 46V24Z" fill={KP.skyL} />
        <Sparkle x={32} y={16} r={5} fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cuento-2',
    scope: 'routine',
    category: 'noche',
    group: 'cuento',
    variant: 2,
    name: 'Dulces sueños',
    keywords: 'sueños almohada dormir noche rutina calma',
    fallbackEmoji: '😴',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <rect x="13" y="25" width="38" height="22" rx="10" fill={KP.white} />
        <path d="M22 36C24 39 28 39 30 36M34 36C36 39 40 39 42 36" fill="none" strokeWidth="2.4" />
        <Sparkle x={47} y={16} r={4} />
      </KpSvg>
    ),
  },

  // === FIN DE SEMANA Y ESPECIALES ===
  {
    id: 'svg:finde-1',
    scope: 'routine',
    category: 'especial',
    group: 'finde',
    variant: 1,
    name: 'Calendario estrella',
    keywords: 'fin de semana calendario especial sabado domingo rutina',
    fallbackEmoji: '🗓️',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <rect x="13" y="17" width="38" height="33" rx="6" fill={KP.white} />
        <rect x="13" y="17" width="38" height="10" rx="4" fill={KP.coralL} />
        <path d="M22 12V20M42 12V20" strokeWidth="3.2" />
        <Sparkle x={32} y={38} r={7} fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:finde-2',
    scope: 'routine',
    category: 'especial',
    group: 'finde',
    variant: 2,
    name: 'Lista de aventuras',
    keywords: 'checklist aventura rutina fin de semana lista',
    fallbackEmoji: '📋',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="16" y="15" width="32" height="37" rx="5" fill={KP.white} />
        <rect x="25" y="11" width="14" height="8" rx="3" fill={KP.gold} />
        <path d="M23 28L26 31L31 26M34 29H41M23 39L26 42L31 37M34 40H41" stroke={KP.green} strokeWidth="2.6" fill="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:viaje-1',
    scope: 'routine',
    category: 'especial',
    group: 'viaje',
    variant: 1,
    name: 'Maleta de viaje',
    keywords: 'viaje maleta vacaciones rutina salida',
    fallbackEmoji: '🧳',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M25 22V15H39V22" fill="none" strokeWidth="3.2" />
        <rect x="14" y="22" width="36" height="27" rx="6" fill={KP.skyD} />
        <path d="M24 22V49M40 22V49" stroke={KP.sun} strokeWidth="3" />
        <circle cx="32" cy="36" r="4" fill={KP.coralL} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:viaje-2',
    scope: 'routine',
    category: 'especial',
    group: 'viaje',
    variant: 2,
    name: 'Cohete rutina',
    keywords: 'cohete despegar aventura rapido rutina especial',
    fallbackEmoji: '🚀',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M32 11C41 18 42 32 40 42H24C22 32 23 18 32 11Z" fill={KP.white} />
        <path d="M24 34L15 44H24M40 34L49 44H40" fill={KP.coralL} />
        <circle cx="32" cy="28" r="5" fill={KP.skyD} />
        <path d="M28 43L32 52L36 43Z" fill={KP.amber} />
      </KpSvg>
    ),
  },
];
