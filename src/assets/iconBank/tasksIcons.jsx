import React from 'react';
import { KP, KpSvg, Sparkle } from './svgPrimitives';

export const TASK_CATEGORIES = [
  { id: 'all', label: 'Todas', emoji: '✨' },
  { id: 'higiene', label: 'Higiene', emoji: '🪥' },
  { id: 'estudio', label: 'Estudio', emoji: '📚' },
  { id: 'organizacion', label: 'Organización', emoji: '🛏️' },
  { id: 'hogar', label: 'Hogar', emoji: '🏠' },
  { id: 'mascotas', label: 'Mascotas y Plantas', emoji: '🐾' },
  { id: 'salud', label: 'Salud y Comida', emoji: '🥦' },
  { id: 'valores', label: 'Valores', emoji: '💛' },
  { id: 'autonomia', label: 'Autonomía', emoji: '👟' },
  { id: 'tecnologia', label: 'Tecnología', emoji: '🔋' },
  { id: 'deporte_musica', label: 'Deporte y Música', emoji: '🥋' },
];

export const TASK_ICONS = [
  // === HIGIENE ===
  {
    id: 'svg:cepillo-1',
    scope: 'task',
    category: 'higiene',
    group: 'cepillo',
    variant: 1,
    name: 'Cepillo dental clásico',
    keywords: 'dientes cepillar cepillo pasta higiene boca lavar',
    fallbackEmoji: '🪥',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M16 48L42 22" stroke={KP.skyD} strokeWidth="8" />
        <path d="M16 48L42 22" stroke={KP.ink} strokeWidth="2.6" />
        <rect x="37" y="13" width="13" height="8" rx="3" transform="rotate(45 37 13)" fill={KP.white} />
        <path d="M36 18C38 12 45 10 49 14C46 18 42 21 36 18Z" fill={KP.mint} />
        <circle cx="20" cy="24" r="3" fill={KP.white} />
        <circle cx="27" cy="18" r="2" fill={KP.white} />
        <Sparkle x={49} y={32} r={4.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cepillo-2',
    scope: 'task',
    category: 'higiene',
    group: 'cepillo',
    variant: 2,
    name: 'Cepillo eléctrico',
    keywords: 'dientes cepillar cepillo electrico higiene boca',
    fallbackEmoji: '🪥',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="26" y="29" width="12" height="23" rx="6" fill={KP.skyD} />
        <rect x="29" y="14" width="6" height="17" rx="3" fill={KP.white} />
        <rect x="33" y="13" width="8" height="8" rx="3" fill={KP.sun} />
        <circle cx="32" cy="39" r="2.6" fill={KP.white} />
        <path d="M21 15L17 12M21 21H16M45 16L49 13" stroke={KP.amber} strokeWidth="2.6" />
        <Sparkle x={48} y={34} r={4} fill={KP.white} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cepillo-3',
    scope: 'task',
    category: 'higiene',
    group: 'cepillo',
    variant: 3,
    name: 'Vaso y sonrisa',
    keywords: 'dientes sonrisa vaso cepillo pasta higiene',
    fallbackEmoji: '😁',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M27 32L21 15" stroke={KP.coralL} strokeWidth="6" />
        <path d="M36 32L42 18" stroke={KP.mint} strokeWidth="6" />
        <path d="M19 30H45L42 52H22L19 30Z" fill={KP.sky} />
        <path d="M24 41C28 45 36 45 40 41" stroke={KP.white} strokeWidth="2.8" fill="none" />
        <Sparkle x={50} y={18} r={4} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:ducha-1',
    scope: 'task',
    category: 'higiene',
    group: 'ducha',
    variant: 1,
    name: 'Ducha refrescante',
    keywords: 'ducha bañar baño agua higiene jabon',
    fallbackEmoji: '🚿',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M14 26V18C14 13 18 11 23 11H30C35 11 38 14 38 19" fill="none" stroke={KP.slate} strokeWidth="5" />
        <path d="M28 24H48L44 17H32L28 24Z" fill={KP.gold} />
        <path d="M30 33L27 39M38 33V41M46 33L49 39" stroke={KP.skyD} strokeWidth="3.2" />
        <path d="M29 46L27 51M38 47V52M47 46L49 51" stroke={KP.skyD} strokeWidth="3.2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:ducha-2',
    scope: 'task',
    category: 'higiene',
    group: 'ducha',
    variant: 2,
    name: 'Bañera con espuma',
    keywords: 'bañera baño espuma burbujas patito higiene',
    fallbackEmoji: '🛁',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <circle cx="23" cy="28" r="7" fill={KP.white} />
        <circle cx="33" cy="25" r="8" fill={KP.white} />
        <circle cx="43" cy="28" r="6" fill={KP.white} />
        <path d="M12 31H52V39C52 46 46 50 38 50H26C18 50 12 46 12 39V31Z" fill={KP.sky} />
        <path d="M18 50L16 54M46 50L48 54" strokeWidth="3.2" />
        <circle cx="31" cy="14" r="3.5" fill={KP.white} />
        <circle cx="42" cy="13" r="2.5" fill={KP.white} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:ducha-3',
    scope: 'task',
    category: 'higiene',
    group: 'ducha',
    variant: 3,
    name: 'Patito de baño',
    keywords: 'baño patito ducha agua burbujas higiene',
    fallbackEmoji: '🦆',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <path d="M14 45C20 42 26 48 32 45C38 42 44 48 50 45" stroke={KP.skyD} strokeWidth="3.2" fill="none" />
        <path d="M19 36C19 28 28 28 36 30C42 30 46 33 46 39C46 44 40 46 31 46C22 46 19 42 19 36Z" fill={KP.sun} />
        <circle cx="27" cy="23" r="9" fill={KP.sun} />
        <path d="M16 24C13 24 12 22 15 21L19 22Z" fill={KP.orange} />
        <circle cx="24" cy="21" r="1.8" fill={KP.ink} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:manos-1',
    scope: 'task',
    category: 'higiene',
    group: 'manos',
    variant: 1,
    name: 'Jabón y burbujas',
    keywords: 'manos lavar jabon burbujas higiene limpio',
    fallbackEmoji: '🧼',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <rect x="16" y="28" width="32" height="20" rx="9" fill={KP.rose} />
        <rect x="22" y="33" width="20" height="10" rx="5" fill={KP.roseL} stroke="none" />
        <circle cx="22" cy="20" r="5" fill={KP.white} />
        <circle cx="34" cy="16" r="4" fill={KP.skyL} />
        <circle cx="44" cy="23" r="5.5" fill={KP.white} />
        <Sparkle x={17} y={32} r={3.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:manos-2',
    scope: 'task',
    category: 'higiene',
    group: 'manos',
    variant: 2,
    name: 'Manos limpias',
    keywords: 'manos lavar agua limpio higiene palma',
    fallbackEmoji: '🫧',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M22 36V23C22 20 26 20 26 23V31M26 30V18C26 15 30 15 30 18V30M30 30V19C30 16 34 16 34 19V31M34 31V24C34 21 38 21 38 24V38C38 46 34 50 28 50C21 50 18 45 18 39V32C18 29 22 29 22 32" fill={KP.skin1} />
        <circle cx="45" cy="21" r="5" fill={KP.white} />
        <circle cx="48" cy="33" r="4" fill={KP.skyL} />
        <Sparkle x={44} y={44} r={4.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:peinar-1',
    scope: 'task',
    category: 'higiene',
    group: 'peinar',
    variant: 1,
    name: 'Peine clásico',
    keywords: 'peinar cabello pelo peine cepillo higiene',
    fallbackEmoji: '💇',
    render: () => (
      <KpSvg bg={KP.honey}>
        <rect x="13" y="21" width="38" height="22" rx="7" transform="rotate(-18 13 21)" fill={KP.gold} />
        <path d="M18 36L20 42M24 34L26 40M30 32L32 38M36 30L38 36M42 28L44 34" stroke={KP.ink} strokeWidth="2.8" />
        <Sparkle x={49} y={45} r={4} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:peinar-2',
    scope: 'task',
    category: 'higiene',
    group: 'peinar',
    variant: 2,
    name: 'Cepillo de cabello',
    keywords: 'peinar cepillo pelo cabello arreglo higiene',
    fallbackEmoji: '✨',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <rect x="27" y="34" width="10" height="19" rx="5" fill={KP.violet} />
        <ellipse cx="32" cy="24" rx="11" ry="13" fill={KP.rose} />
        <circle cx="28" cy="20" r="1.5" fill={KP.white} stroke="none" />
        <circle cx="36" cy="20" r="1.5" fill={KP.white} stroke="none" />
        <circle cx="32" cy="24" r="1.5" fill={KP.white} stroke="none" />
        <circle cx="28" cy="28" r="1.5" fill={KP.white} stroke="none" />
        <circle cx="36" cy="28" r="1.5" fill={KP.white} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:pijama-1',
    scope: 'task',
    category: 'higiene',
    group: 'pijama',
    variant: 1,
    name: 'Pijama de estrellas',
    keywords: 'pijama dormir noche cambiarse ropa higiene',
    fallbackEmoji: '🛌',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M22 16L13 24L19 31L23 27V48H41V27L45 31L51 24L42 16H37C35 19 29 19 27 16H22Z" fill={KP.sky} />
        <Sparkle x={32} y={32} r={4.5} />
        <circle cx="28" cy="42" r="1.8" fill={KP.sun} stroke="none" />
        <circle cx="36" cy="40" r="1.8" fill={KP.sun} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:pijama-2',
    scope: 'task',
    category: 'higiene',
    group: 'pijama',
    variant: 2,
    name: 'Crema y toalla',
    keywords: 'crema toalla cara rostro higiene secar',
    fallbackEmoji: '🧴',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="22" y="21" width="20" height="31" rx="6" fill={KP.white} />
        <rect x="28" y="13" width="8" height="8" rx="2" fill={KP.mint} />
        <path d="M22 33H42V43H22Z" fill={KP.sky} stroke="none" />
        <path d="M22 33H42M22 43H42" stroke={KP.ink} strokeWidth="2.2" />
        <Sparkle x={49} y={19} r={4} />
      </KpSvg>
    ),
  },

  // === ESTUDIO ===
  {
    id: 'svg:deberes-1',
    scope: 'task',
    category: 'estudio',
    group: 'deberes',
    variant: 1,
    name: 'Cuaderno y lápiz',
    keywords: 'deberes tarea escolar cuaderno lapiz estudio escribir',
    fallbackEmoji: '📝',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <rect x="14" y="13" width="28" height="38" rx="5" fill={KP.white} />
        <path d="M20 22H36M20 29H36M20 36H30" stroke={KP.skyD} strokeWidth="2.6" />
        <path d="M35 45L49 23L54 26L40 48L33 50L35 45Z" fill={KP.gold} />
        <path d="M46 28L51 31" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:deberes-2',
    scope: 'task',
    category: 'estudio',
    group: 'deberes',
    variant: 2,
    name: 'Lápiz gigante',
    keywords: 'lapiz deberes estudiar escribir colegio tarea',
    fallbackEmoji: '✏️',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M18 46L41 14L50 21L27 52L16 54L18 46Z" fill={KP.amber} />
        <path d="M36 21L45 28" />
        <path d="M39 17L47 23L50 20C52 17 48 12 44 13L39 17Z" fill={KP.rose} />
        <Sparkle x={18} y={20} r={4.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:deberes-3',
    scope: 'task',
    category: 'estudio',
    group: 'deberes',
    variant: 3,
    name: 'Hoja con estrella A+',
    keywords: 'deberes examen nota estrella estudio colegio',
    fallbackEmoji: '📄',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="16" y="12" width="32" height="40" rx="5" fill={KP.white} />
        <path d="M23 36H41M23 43H35" stroke={KP.slate} strokeWidth="2.6" />
        <circle cx="32" cy="24" r="8" fill={KP.sun} />
        <path d="M28 24L31 27L37 21" stroke={KP.green} strokeWidth="3" fill="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:lectura-1',
    scope: 'task',
    category: 'estudio',
    group: 'lectura',
    variant: 1,
    name: 'Libro abierto',
    keywords: 'leer lectura libro cuento estudio biblioteca',
    fallbackEmoji: '📖',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M10 18C18 16 26 17 32 22V48C26 43 18 42 10 44V18Z" fill={KP.white} />
        <path d="M54 18C46 16 38 17 32 22V48C38 43 46 42 54 44V18Z" fill={KP.skyL} />
        <path d="M16 26H26M16 33H26M38 26H48M38 33H46" stroke={KP.skyD} strokeWidth="2.2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:lectura-2',
    scope: 'task',
    category: 'estudio',
    group: 'lectura',
    variant: 2,
    name: 'Pila de libros',
    keywords: 'libros estudiar leer colegio biblioteca pila',
    fallbackEmoji: '📚',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <rect x="13" y="38" width="38" height="11" rx="3" fill={KP.coralL} />
        <rect x="16" y="27" width="34" height="11" rx="3" fill={KP.sky} />
        <rect x="14" y="16" width="32" height="11" rx="3" fill={KP.gold} />
        <path d="M22 43H42M24 32H41M22 21H37" stroke={KP.white} strokeWidth="2.4" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:lectura-3',
    scope: 'task',
    category: 'estudio',
    group: 'lectura',
    variant: 3,
    name: 'Cuento mágico',
    keywords: 'cuento leer libro estrella magia estudio',
    fallbackEmoji: '📕',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <rect x="17" y="13" width="30" height="38" rx="5" fill={KP.violet} />
        <rect x="17" y="13" width="8" height="38" rx="3" fill={KP.ink} opacity="0.22" stroke="none" />
        <Sparkle x={35} y={30} r={7} fill={KP.sun} />
        <rect x="33" y="45" width="7" height="7" fill={KP.coralL} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:mochila-1',
    scope: 'task',
    category: 'estudio',
    group: 'mochila',
    variant: 1,
    name: 'Mochila escolar',
    keywords: 'mochila colegio escuela preparar libros estudio',
    fallbackEmoji: '🎒',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M25 18V14C25 11 28 10 32 10C36 10 39 11 39 14V18" fill="none" strokeWidth="3.2" />
        <rect x="17" y="18" width="30" height="33" rx="10" fill={KP.coralL} />
        <rect x="22" y="32" width="20" height="14" rx="5" fill={KP.sun} />
        <path d="M22 25H42" stroke={KP.white} strokeWidth="2.6" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:mochila-2',
    scope: 'task',
    category: 'estudio',
    group: 'mochila',
    variant: 2,
    name: 'Mochila aventura',
    keywords: 'mochila escolar excursion colegio preparar',
    fallbackEmoji: '🎒',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="17" y="18" width="30" height="33" rx="9" fill={KP.green} />
        <path d="M17 26C17 20 23 17 32 17C41 17 47 20 47 26V31C41 34 23 34 17 31V26Z" fill={KP.gold} />
        <rect x="28" y="30" width="8" height="7" rx="2" fill={KP.white} />
        <path d="M24 44H40" stroke={KP.mintL} strokeWidth="3" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:musica-1',
    scope: 'task',
    category: 'estudio',
    group: 'musica',
    variant: 1,
    name: 'Guitarra práctica',
    keywords: 'musica guitarra instrumento practicar tocar',
    fallbackEmoji: '🎸',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M36 28L49 15" stroke={KP.brown} strokeWidth="6" />
        <circle cx="24" cy="40" r="11" fill={KP.amber} />
        <circle cx="32" cy="31" r="7" fill={KP.amber} />
        <circle cx="26" cy="38" r="3.5" fill={KP.ink} stroke="none" />
        <Sparkle x={47} y={38} r={4} fill={KP.sky} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:musica-2',
    scope: 'task',
    category: 'estudio',
    group: 'musica',
    variant: 2,
    name: 'Notas musicales',
    keywords: 'musica piano canto practicar notas estudio',
    fallbackEmoji: '🎵',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M24 42V18L44 13V37" fill="none" strokeWidth="3.5" />
        <ellipse cx="19" cy="43" rx="6" ry="5" fill={KP.violet} />
        <ellipse cx="39" cy="38" rx="6" ry="5" fill={KP.rose} />
        <path d="M24 24L44 19" strokeWidth="2.8" />
        <Sparkle x={16} y={17} r={4} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:arte-1',
    scope: 'task',
    category: 'estudio',
    group: 'arte',
    variant: 1,
    name: 'Paleta de colores',
    keywords: 'dibujo arte pintar colores estudio creatividad',
    fallbackEmoji: '🎨',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M32 13C19 13 11 22 11 33C11 43 19 50 28 50C32 50 34 47 34 44C34 41 37 40 40 40H43C49 40 53 36 53 30C53 20 44 13 32 13Z" fill={KP.honey} />
        <circle cx="22" cy="28" r="3.6" fill={KP.coral} stroke="none" />
        <circle cx="30" cy="21" r="3.6" fill={KP.amber} stroke="none" />
        <circle cx="40" cy="24" r="3.6" fill={KP.skyD} stroke="none" />
        <circle cx="22" cy="38" r="3.6" fill={KP.green} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:arte-2',
    scope: 'task',
    category: 'estudio',
    group: 'arte',
    variant: 2,
    name: 'Pincel creativo',
    keywords: 'pintar pincel arte dibujo manualidad estudio',
    fallbackEmoji: '🖌️',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M16 49C16 42 20 38 25 38C28 38 30 40 30 43C30 48 25 51 16 49Z" fill={KP.coralL} />
        <path d="M27 37L46 15L50 19L31 41Z" fill={KP.gold} />
        <Sparkle x={19} y={20} r={4.5} />
        <circle cx="44" cy="43" r="4" fill={KP.skyD} stroke="none" />
      </KpSvg>
    ),
  },

  // === ORGANIZACIÓN ===
  {
    id: 'svg:cama-1',
    scope: 'task',
    category: 'organizacion',
    group: 'cama',
    variant: 1,
    name: 'Cama ordenada',
    keywords: 'cama hacer cuarto habitacion dormir orden organizacion',
    fallbackEmoji: '🛏️',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <rect x="10" y="29" width="44" height="17" rx="4" fill={KP.sky} />
        <rect x="14" y="22" width="14" height="9" rx="4" fill={KP.white} />
        <path d="M10 34H54V42C54 45 52 46 49 46H15C12 46 10 45 10 42V34Z" fill={KP.coralL} />
        <path d="M12 18V51M52 27V51" strokeWidth="3.2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cama-2',
    scope: 'task',
    category: 'organizacion',
    group: 'cama',
    variant: 2,
    name: 'Cama de estrellas',
    keywords: 'cama estrellas edredon almohada orden organizacion',
    fallbackEmoji: '🛏️',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <rect x="12" y="27" width="40" height="20" rx="5" fill={KP.white} />
        <rect x="17" y="21" width="12" height="8" rx="4" fill={KP.sun} />
        <rect x="33" y="21" width="12" height="8" rx="4" fill={KP.sun} />
        <rect x="12" y="33" width="40" height="14" rx="4" fill={KP.violet} />
        <Sparkle x={32} y={40} r={4.5} fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cama-3',
    scope: 'task',
    category: 'organizacion',
    group: 'cama',
    variant: 3,
    name: 'Almohada mullida',
    keywords: 'almohada cama orden cuarto descanso organizacion',
    fallbackEmoji: '🛌',
    render: () => (
      <KpSvg bg={KP.honey}>
        <rect x="12" y="20" width="40" height="26" rx="11" fill={KP.white} />
        <path d="M18 26C25 29 39 29 46 26" stroke={KP.sky} strokeWidth="2.4" fill="none" />
        <path d="M18 40C25 37 39 37 46 40" stroke={KP.sky} strokeWidth="2.4" fill="none" />
        <Sparkle x={50} y={16} r={4.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:juguetes-1',
    scope: 'task',
    category: 'organizacion',
    group: 'juguetes',
    variant: 1,
    name: 'Caja de juguetes',
    keywords: 'juguetes ordenar recoger caja cuarto organizacion',
    fallbackEmoji: '🧸',
    render: () => (
      <KpSvg bg={KP.honey}>
        <rect x="16" y="16" width="13" height="13" rx="3" fill={KP.coralL} />
        <circle cx="40" cy="21" r="7" fill={KP.sky} />
        <rect x="13" y="28" width="38" height="22" rx="6" fill={KP.gold} />
        <rect x="25" y="34" width="14" height="5" rx="2.5" fill={KP.white} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:juguetes-2',
    scope: 'task',
    category: 'organizacion',
    group: 'juguetes',
    variant: 2,
    name: 'Osito de peluche',
    keywords: 'osito peluche juguetes recoger cuarto organizacion',
    fallbackEmoji: '🧸',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <circle cx="20" cy="20" r="6" fill={KP.brownL} />
        <circle cx="44" cy="20" r="6" fill={KP.brownL} />
        <circle cx="32" cy="30" r="13" fill={KP.brownL} />
        <ellipse cx="32" cy="34" rx="5.5" ry="4.5" fill={KP.honey} stroke="none" />
        <circle cx="27" cy="28" r="1.8" fill={KP.ink} stroke="none" />
        <circle cx="37" cy="28" r="1.8" fill={KP.ink} stroke="none" />
        <circle cx="32" cy="32" r="2" fill={KP.ink} stroke="none" />
        <rect x="21" y="42" width="22" height="10" rx="5" fill={KP.brownL} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:juguetes-3',
    scope: 'task',
    category: 'organizacion',
    group: 'juguetes',
    variant: 3,
    name: 'Bloques apilados',
    keywords: 'bloques juguetes orden cuarto lego organizacion',
    fallbackEmoji: '🧱',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="14" y="35" width="18" height="15" rx="4" fill={KP.coralL} />
        <rect x="32" y="35" width="18" height="15" rx="4" fill={KP.sky} />
        <rect x="23" y="19" width="18" height="16" rx="4" fill={KP.sun} />
        <path d="M23 42.5H23.1M41 42.5H41.1M32 27H32.1" strokeWidth="3.6" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:ropa-1',
    scope: 'task',
    category: 'organizacion',
    group: 'ropa',
    variant: 1,
    name: 'Camiseta doblada',
    keywords: 'ropa doblar guardar armario organizacion camisa',
    fallbackEmoji: '👕',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M22 15L11 23L17 31L22 27V49H42V27L47 31L53 23L42 15H37C35 19 29 19 27 15H22Z" fill={KP.sky} />
        <circle cx="32" cy="33" r="4" fill={KP.sun} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:ropa-2',
    scope: 'task',
    category: 'organizacion',
    group: 'ropa',
    variant: 2,
    name: 'Ropa en gancho',
    keywords: 'ropa gancho percha armario colgar orden',
    fallbackEmoji: '🧥',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M32 18C32 14 35 12 37 14C38 16 36 18 32 18ZM32 18L13 33H51L32 18Z" fill="none" strokeWidth="3" />
        <rect x="19" y="33" width="26" height="17" rx="4" fill={KP.rose} />
        <path d="M26 41H38" stroke={KP.white} strokeWidth="2.6" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:escritorio-1',
    scope: 'task',
    category: 'organizacion',
    group: 'escritorio',
    variant: 1,
    name: 'Escritorio limpio',
    keywords: 'escritorio mesa estudio orden limpiar organizacion',
    fallbackEmoji: '🪑',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="11" y="29" width="42" height="7" rx="3" fill={KP.brownL} />
        <path d="M15 36V51M49 36V51" strokeWidth="3.2" />
        <rect x="16" y="18" width="12" height="11" rx="2" fill={KP.sky} />
        <rect x="38" y="20" width="9" height="9" rx="2" fill={KP.coralL} />
        <Sparkle x={48} y={14} r={3.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:escritorio-2',
    scope: 'task',
    category: 'organizacion',
    group: 'escritorio',
    variant: 2,
    name: 'Portalápices ordenado',
    keywords: 'lapices escritorio orden organizar estudio mesa',
    fallbackEmoji: '✏️',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M24 31L21 15" stroke={KP.coral} strokeWidth="5" />
        <path d="M32 31V13" stroke={KP.skyD} strokeWidth="5" />
        <path d="M40 31L43 16" stroke={KP.green} strokeWidth="5" />
        <rect x="18" y="29" width="28" height="22" rx="6" fill={KP.gold} />
        <circle cx="32" cy="40" r="3" fill={KP.white} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:zapatos-1',
    scope: 'task',
    category: 'organizacion',
    group: 'zapatos',
    variant: 1,
    name: 'Zapatillas en orden',
    keywords: 'zapatos zapatillas tenis guardar orden zapatero',
    fallbackEmoji: '👟',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <path d="M12 40V27L22 27L29 35H46C50 35 52 38 52 41V44H12V40Z" fill={KP.skyD} />
        <rect x="12" y="42" width="40" height="5" rx="2.5" fill={KP.white} />
        <path d="M24 31L27 34M28 33L31 36" stroke={KP.white} strokeWidth="2.4" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:zapatos-2',
    scope: 'task',
    category: 'organizacion',
    group: 'zapatos',
    variant: 2,
    name: 'Par de zapatos',
    keywords: 'zapatos par orden entrada guardar organizacion',
    fallbackEmoji: '👞',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M13 31V21L21 21L24 27H32C35 27 36 29 36 31V34H13V31Z" fill={KP.coralL} />
        <path d="M26 45V35L34 35L37 41H47C50 41 51 43 51 45V48H26V45Z" fill={KP.gold} />
      </KpSvg>
    ),
  },

  // === HOGAR ===
  {
    id: 'svg:mesa-1',
    scope: 'task',
    category: 'hogar',
    group: 'mesa',
    variant: 1,
    name: 'Poner la mesa',
    keywords: 'mesa poner plato cubiertos comer hogar cocina',
    fallbackEmoji: '🍽️',
    render: () => (
      <KpSvg bg={KP.honey}>
        <circle cx="32" cy="33" r="14" fill={KP.white} />
        <circle cx="32" cy="33" r="8" fill={KP.skyL} strokeWidth="2" />
        <path d="M11 19V46M14 19V27M8 19V27" strokeWidth="2.6" />
        <path d="M52 46V21C50 22 49 26 49 32H52" strokeWidth="2.6" fill={KP.slateL} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:mesa-2',
    scope: 'task',
    category: 'hogar',
    group: 'mesa',
    variant: 2,
    name: 'Tazón y cuchara',
    keywords: 'cocina plato mesa desayuno cenar recoger hogar',
    fallbackEmoji: '🥣',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M36 29L48 16" stroke={KP.amber} strokeWidth="5" />
        <path d="M13 29H51V33C51 43 43 49 32 49C21 49 13 43 13 33V29Z" fill={KP.coralL} />
        <path d="M22 36H42" stroke={KP.white} strokeWidth="2.6" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:barrer-1',
    scope: 'task',
    category: 'hogar',
    group: 'barrer',
    variant: 1,
    name: 'Escoba mágica',
    keywords: 'barrer escoba limpiar piso suelo hogar',
    fallbackEmoji: '🧹',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M44 13L29 34" stroke={KP.brown} strokeWidth="5.5" />
        <path d="M24 31L36 39L26 52L13 44L24 31Z" fill={KP.gold} />
        <path d="M18 46L22 40M23 49L27 43" stroke={KP.ink} strokeWidth="2.2" />
        <Sparkle x={47} y={40} r={4} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:barrer-2',
    scope: 'task',
    category: 'hogar',
    group: 'barrer',
    variant: 2,
    name: 'Esponja y brillo',
    keywords: 'limpiar esponja trapo brillo hogar ordenar',
    fallbackEmoji: '🧽',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <rect x="14" y="24" width="36" height="22" rx="7" fill={KP.sun} />
        <circle cx="24" cy="33" r="3" fill={KP.amber} stroke="none" />
        <circle cx="35" cy="38" r="3.5" fill={KP.amber} stroke="none" />
        <circle cx="41" cy="31" r="2.2" fill={KP.amber} stroke="none" />
        <Sparkle x={48} y={17} r={5} fill={KP.white} />
        <Sparkle x={18} y={18} r={3.5} fill={KP.white} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:basura-1',
    scope: 'task',
    category: 'hogar',
    group: 'basura',
    variant: 1,
    name: 'Bote de reciclaje',
    keywords: 'basura reciclaje sacar bote papelera hogar',
    fallbackEmoji: '♻️',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M21 22H43L40 50H24L21 22Z" fill={KP.green} />
        <rect x="18" y="16" width="28" height="6" rx="3" fill={KP.mint} />
        <path d="M28 16V12H36V16" fill="none" />
        <path d="M28 32L32 28L36 32M32 28V42" stroke={KP.white} strokeWidth="2.6" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:basura-2',
    scope: 'task',
    category: 'hogar',
    group: 'basura',
    variant: 2,
    name: 'Bolsa de basura',
    keywords: 'basura bolsa sacar contenedor hogar limpiar',
    fallbackEmoji: '🗑️',
    render: () => (
      <KpSvg bg={KP.slateL}>
        <path d="M25 20L21 13H43L39 20" fill={KP.sky} />
        <path d="M25 20H39C46 27 49 36 45 45C43 49 38 51 32 51C26 51 21 49 19 45C15 36 18 27 25 20Z" fill={KP.skyD} />
        <path d="M25 22H39" stroke={KP.sun} strokeWidth="3.2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:platos-1',
    scope: 'task',
    category: 'hogar',
    group: 'platos',
    variant: 1,
    name: 'Platos relucientes',
    keywords: 'platos lavar fregar loza cocina hogar',
    fallbackEmoji: '🍽️',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <circle cx="32" cy="34" r="16" fill={KP.white} />
        <circle cx="32" cy="34" r="10" fill={KP.skyL} strokeWidth="2" />
        <circle cx="46" cy="18" r="5" fill={KP.white} />
        <Sparkle x={17} y={19} r={4.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:platos-2',
    scope: 'task',
    category: 'hogar',
    group: 'platos',
    variant: 2,
    name: 'Fregadero con espuma',
    keywords: 'lavar platos fregadero espuma cocina hogar',
    fallbackEmoji: '🫧',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <rect x="13" y="29" width="38" height="20" rx="5" fill={KP.white} />
        <path d="M32 29V15C32 12 37 12 37 15" fill="none" stroke={KP.slate} strokeWidth="4" />
        <circle cx="22" cy="27" r="5" fill={KP.skyL} />
        <circle cx="41" cy="26" r="5.5" fill={KP.skyL} />
        <circle cx="30" cy="25" r="4" fill={KP.white} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:tender-1',
    scope: 'task',
    category: 'hogar',
    group: 'tender',
    variant: 1,
    name: 'Ropa al sol',
    keywords: 'tender ropa lavar lavanderia pinzas hogar',
    fallbackEmoji: '🧺',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M10 19Q32 24 54 19" fill="none" strokeWidth="2.6" />
        <rect x="16" y="22" width="14" height="19" rx="3" fill={KP.sky} />
        <rect x="34" y="22" width="14" height="19" rx="3" fill={KP.coralL} />
        <rect x="21" y="17" width="4" height="7" rx="1" fill={KP.gold} />
        <rect x="39" y="17" width="4" height="7" rx="1" fill={KP.gold} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:tender-2',
    scope: 'task',
    category: 'hogar',
    group: 'tender',
    variant: 2,
    name: 'Cesta de ropa',
    keywords: 'cesta ropa lavanderia sucia doblar hogar',
    fallbackEmoji: '🧺',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M15 29H49L44 49H20L15 29Z" fill={KP.gold} />
        <path d="M22 29C22 21 42 21 42 29" fill="none" strokeWidth="3.2" />
        <path d="M22 36H42M24 43H40" stroke={KP.amber} strokeWidth="2.4" />
      </KpSvg>
    ),
  },

  // === MASCOTAS Y PLANTAS (Categoría sugerida) ===
  {
    id: 'svg:perro-1',
    scope: 'task',
    category: 'mascotas',
    group: 'perro',
    variant: 1,
    name: 'Cuidar al perrito',
    keywords: 'perro mascota pasear comida cuidar animal',
    fallbackEmoji: '🐕',
    render: () => (
      <KpSvg bg={KP.honey}>
        <ellipse cx="18" cy="28" rx="6" ry="11" fill={KP.brown} />
        <ellipse cx="46" cy="28" rx="6" ry="11" fill={KP.brown} />
        <circle cx="32" cy="31" r="14" fill={KP.brownL} />
        <ellipse cx="32" cy="36" rx="6" ry="4.5" fill={KP.white} stroke="none" />
        <circle cx="27" cy="29" r="2.2" fill={KP.ink} stroke="none" />
        <circle cx="37" cy="29" r="2.2" fill={KP.ink} stroke="none" />
        <circle cx="32" cy="34" r="2.5" fill={KP.ink} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:perro-2',
    scope: 'task',
    category: 'mascotas',
    group: 'perro',
    variant: 2,
    name: 'Huellita mascota',
    keywords: 'huella perro gato mascota pasear cuidar',
    fallbackEmoji: '🐾',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <ellipse cx="32" cy="38" rx="11" ry="9" fill={KP.brown} />
        <circle cx="19" cy="26" r="4.5" fill={KP.brown} />
        <circle cx="28" cy="19" r="4.5" fill={KP.brown} />
        <circle cx="37" cy="19" r="4.5" fill={KP.brown} />
        <circle cx="45" cy="26" r="4.5" fill={KP.brown} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:gato-1',
    scope: 'task',
    category: 'mascotas',
    group: 'gato',
    variant: 1,
    name: 'Gatito feliz',
    keywords: 'gato mascota comida arena cuidar animal',
    fallbackEmoji: '🐱',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M18 28L16 14L27 21M46 28L48 14L37 21" fill={KP.gold} />
        <circle cx="32" cy="33" r="14" fill={KP.gold} />
        <circle cx="26" cy="31" r="2" fill={KP.ink} stroke="none" />
        <circle cx="38" cy="31" r="2" fill={KP.ink} stroke="none" />
        <path d="M29 36H35L32 39Z" fill={KP.rose} stroke="none" />
        <path d="M13 33H20M14 38H21M44 33H51M43 38H50" strokeWidth="2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:gato-2',
    scope: 'task',
    category: 'mascotas',
    group: 'gato',
    variant: 2,
    name: 'Pecera y pez',
    keywords: 'pez pecera mascota alimentar agua cuidar',
    fallbackEmoji: '🐠',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <circle cx="32" cy="34" r="16" fill={KP.white} />
        <path d="M17 34C23 30 41 38 47 34C47 43 40 49 32 49C24 49 17 43 17 34Z" fill={KP.sky} stroke="none" />
        <ellipse cx="30" cy="38" rx="6" ry="4" fill={KP.orange} />
        <path d="M36 38L41 34V42L36 38Z" fill={KP.orange} />
        <circle cx="27" cy="37" r="1.2" fill={KP.ink} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:planta-1',
    scope: 'task',
    category: 'mascotas',
    group: 'planta',
    variant: 1,
    name: 'Maceta feliz',
    keywords: 'planta regar maceta jardin flores naturaleza',
    fallbackEmoji: '🌱',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M32 31V19" stroke={KP.green} strokeWidth="3.5" />
        <path d="M32 27C23 27 19 21 21 16C26 16 32 20 32 27Z" fill={KP.green} />
        <path d="M32 24C41 24 45 18 43 13C38 13 32 17 32 24Z" fill={KP.mint} />
        <path d="M21 31H43L40 50H24L21 31Z" fill={KP.coralL} />
        <rect x="19" y="29" width="26" height="6" rx="2.5" fill={KP.orange} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:planta-2',
    scope: 'task',
    category: 'mascotas',
    group: 'planta',
    variant: 2,
    name: 'Regadera jardín',
    keywords: 'regar regadera planta agua jardin flores',
    fallbackEmoji: '🚿',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M40 27L52 19" stroke={KP.skyD} strokeWidth="6" />
        <rect x="19" y="26" width="22" height="20" rx="6" fill={KP.skyD} />
        <path d="M19 30C12 30 12 42 19 42" fill="none" strokeWidth="3.2" />
        <circle cx="52" cy="27" r="2" fill={KP.blue} stroke="none" />
        <circle cx="49" cy="33" r="2" fill={KP.blue} stroke="none" />
      </KpSvg>
    ),
  },

  // === SALUD Y COMIDA (Categoría sugerida) ===
  {
    id: 'svg:verdura-1',
    scope: 'task',
    category: 'salud',
    group: 'verdura',
    variant: 1,
    name: 'Brócoli saludable',
    keywords: 'verdura brocoli comer salud comida sano verde',
    fallbackEmoji: '🥦',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M27 36L25 50H39L37 36Z" fill={KP.mint} />
        <circle cx="23" cy="28" r="9" fill={KP.green} />
        <circle cx="41" cy="28" r="9" fill={KP.green} />
        <circle cx="32" cy="21" r="10" fill={KP.green} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:verdura-2',
    scope: 'task',
    category: 'salud',
    group: 'verdura',
    variant: 2,
    name: 'Manzana fresca',
    keywords: 'fruta manzana comer salud sano merienda',
    fallbackEmoji: '🍎',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M32 19V13" stroke={KP.brown} strokeWidth="3.2" />
        <path d="M32 17C38 12 44 13 44 17C40 21 35 20 32 17Z" fill={KP.green} />
        <path d="M32 21C22 17 14 25 16 37C18 47 25 51 32 48C39 51 46 47 48 37C50 25 42 17 32 21Z" fill={KP.coral} />
        <path d="M23 28C22 32 23 36 25 38" stroke={KP.white} strokeWidth="2.6" fill="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:verdura-3',
    scope: 'task',
    category: 'salud',
    group: 'verdura',
    variant: 3,
    name: 'Zanahoria crujiente',
    keywords: 'zanahoria verdura comer sano salud comida',
    fallbackEmoji: '🥕',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M38 18C42 12 48 12 48 17C46 21 41 21 38 18Z" fill={KP.green} />
        <path d="M35 21C35 14 40 11 43 15" fill={KP.mint} />
        <path d="M40 21L21 48C18 51 14 47 17 44L33 17C36 16 41 18 40 21Z" fill={KP.orange} />
        <path d="M29 29L33 32M24 37L27 39" stroke={KP.ink} strokeWidth="2.2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:agua-1',
    scope: 'task',
    category: 'salud',
    group: 'agua',
    variant: 1,
    name: 'Vaso de agua',
    keywords: 'agua beber vaso hidratacion salud tomar',
    fallbackEmoji: '💧',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M18 17H46L42 50H22L18 17Z" fill={KP.white} />
        <path d="M20 29H44L41.5 48H22.5L20 29Z" fill={KP.skyD} stroke="none" />
        <path d="M20 29Q26 26 32 29T44 29" fill="none" stroke={KP.ink} strokeWidth="2.2" />
        <Sparkle x={48} y={17} r={3.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:agua-2',
    scope: 'task',
    category: 'salud',
    group: 'agua',
    variant: 2,
    name: 'Botella deportiva',
    keywords: 'agua botella tomar hidratacion deporte salud',
    fallbackEmoji: '🥤',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="26" y="12" width="12" height="7" rx="2.5" fill={KP.coralL} />
        <rect x="21" y="19" width="22" height="32" rx="8" fill={KP.sky} />
        <rect x="25" y="29" width="14" height="10" rx="3" fill={KP.white} stroke="none" />
        <Sparkle x={32} y={34} r={3.5} fill={KP.skyD} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:dormir-1',
    scope: 'task',
    category: 'salud',
    group: 'dormir',
    variant: 1,
    name: 'Dormir temprano',
    keywords: 'dormir noche descansar temprano salud cama',
    fallbackEmoji: '😴',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M40 16C29 17 22 25 23 36C24 44 31 50 40 49C33 46 30 39 31 32C32 25 35 19 40 16Z" fill={KP.sun} />
        <Sparkle x={46} y={24} r={4.5} fill={KP.white} />
        <Sparkle x={18} y={21} r={3.5} fill={KP.white} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:dormir-2',
    scope: 'task',
    category: 'salud',
    group: 'dormir',
    variant: 2,
    name: 'Zzz descanso',
    keywords: 'dormir zzz descansar siesta salud sueño',
    fallbackEmoji: '💤',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <path d="M16 32H28L16 47H28" fill="none" stroke={KP.violet} strokeWidth="4.2" />
        <path d="M31 21H42L31 33H42" fill="none" stroke={KP.skyD} strokeWidth="3.8" />
        <path d="M43 13H51L43 21H51" fill="none" stroke={KP.amber} strokeWidth="3" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:ejercicio-1',
    scope: 'task',
    category: 'salud',
    group: 'ejercicio',
    variant: 1,
    name: 'Correr / Ejercicio',
    keywords: 'ejercicio correr deporte activo salud entrenar',
    fallbackEmoji: '🏃',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <circle cx="38" cy="18" r="5" fill={KP.gold} />
        <path d="M22 28L33 25L40 31L48 28M33 25L29 37L38 42L43 51M29 37L20 42L16 49" fill="none" stroke={KP.ink} strokeWidth="4.2" />
        <Sparkle x={17} y={21} r={3.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:ejercicio-2',
    scope: 'task',
    category: 'salud',
    group: 'ejercicio',
    variant: 2,
    name: 'Salto y fuerza',
    keywords: 'ejercicio fuerza pesas deporte salud energia',
    fallbackEmoji: '💪',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M19 32H45" stroke={KP.slate} strokeWidth="4.5" />
        <rect x="12" y="21" width="9" height="22" rx="3" fill={KP.coralL} />
        <rect x="43" y="21" width="9" height="22" rx="3" fill={KP.coralL} />
        <Sparkle x={32} y={16} r={4.5} />
      </KpSvg>
    ),
  },

  // === VALORES Y CONVIVENCIA (Categoría sugerida) ===
  {
    id: 'svg:ayudar-1',
    scope: 'task',
    category: 'valores',
    group: 'ayudar',
    variant: 1,
    name: 'Corazón amable',
    keywords: 'ayudar compartir amable respeto cariño valores',
    fallbackEmoji: '💛',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M32 49L15 33C9 27 12 16 21 16C26 16 30 19 32 23C34 19 38 16 43 16C52 16 55 27 49 33L32 49Z" fill={KP.coralL} />
        <path d="M20 24C21 21 24 20 26 22" stroke={KP.white} strokeWidth="2.8" fill="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:ayudar-2',
    scope: 'task',
    category: 'valores',
    group: 'ayudar',
    variant: 2,
    name: 'Mano amiga',
    keywords: 'ayudar compartir equipo solidaridad valores familia',
    fallbackEmoji: '🤝',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M12 31L25 22L34 29L21 40L12 31Z" fill={KP.sky} />
        <path d="M52 31L39 22L30 29L43 40L52 31Z" fill={KP.gold} />
        <path d="M24 38L32 46L40 38" fill="none" strokeWidth="3.2" />
        <Sparkle x={32} y={16} r={4} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:gracias-1',
    scope: 'task',
    category: 'valores',
    group: 'gracias',
    variant: 1,
    name: 'Sonrisa positiva',
    keywords: 'gracias respeto amabilidad sonrisa actitud valores',
    fallbackEmoji: '😊',
    render: () => (
      <KpSvg bg={KP.sun}>
        <circle cx="32" cy="32" r="18" fill={KP.gold} />
        <circle cx="25" cy="28" r="2.6" fill={KP.ink} stroke="none" />
        <circle cx="39" cy="28" r="2.6" fill={KP.ink} stroke="none" />
        <path d="M24 36C27 42 37 42 40 36" fill="none" strokeWidth="3.2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:gracias-2',
    scope: 'task',
    category: 'valores',
    group: 'gracias',
    variant: 2,
    name: 'Estrella de conducta',
    keywords: 'buena conducta respeto estrella logro valores',
    fallbackEmoji: '🌟',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M32 13L37.5 24.5L50 26.2L41 35L43.2 47.5L32 41.5L20.8 47.5L23 35L14 26.2L26.5 24.5L32 13Z" fill={KP.amber} />
        <circle cx="28" cy="31" r="2" fill={KP.ink} stroke="none" />
        <circle cx="36" cy="31" r="2" fill={KP.ink} stroke="none" />
        <path d="M29 36C31 38 33 38 35 36" fill="none" strokeWidth="2.4" />
      </KpSvg>
    ),
  },

  // === AUTONOMÍA / PREPARACIÓN ===
  {
    id: 'svg:vestirse-1',
    scope: 'task',
    category: 'autonomia',
    group: 'vestirse',
    variant: 1,
    name: 'Vestirse solo',
    keywords: 'vestirse ropa cambiarse autonomia mañana listo',
    fallbackEmoji: '👔',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M22 14L12 22L18 30L22 26V48H42V26L46 30L52 22L42 14H37C35 18 29 18 27 14H22Z" fill={KP.mint} />
        <path d="M32 22V48" stroke={KP.white} strokeWidth="2.4" strokeDasharray="3 4" />
        <Sparkle x={49} y={14} r={4} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:vestirse-2',
    scope: 'task',
    category: 'autonomia',
    group: 'vestirse',
    variant: 2,
    name: 'Chaqueta lista',
    keywords: 'chaqueta abrigo vestirse preparar salir autonomia',
    fallbackEmoji: '🧥',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M20 16L11 27L17 34L22 29V49H42V29L47 34L53 27L44 16H38L32 23L26 16H20Z" fill={KP.coralL} />
        <path d="M32 23V49" strokeWidth="2.6" />
        <circle cx="28" cy="36" r="1.8" fill={KP.sun} stroke="none" />
        <circle cx="36" cy="36" r="1.8" fill={KP.sun} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cordones-1',
    scope: 'task',
    category: 'autonomia',
    group: 'cordones',
    variant: 1,
    name: 'Atar cordones',
    keywords: 'cordones zapatos atar nudo autonomia tenis',
    fallbackEmoji: '🎀',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M32 31C23 20 12 22 15 32C17 37 25 36 32 31Z" fill={KP.coralL} />
        <path d="M32 31C41 20 52 22 49 32C47 37 39 36 32 31Z" fill={KP.coralL} />
        <path d="M32 31L22 49M32 31L42 49" strokeWidth="3.2" />
        <circle cx="32" cy="31" r="5" fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cordones-2',
    scope: 'task',
    category: 'autonomia',
    group: 'cordones',
    variant: 2,
    name: 'Zapatilla lista',
    keywords: 'zapatilla zapato atarse salir colegio autonomia',
    fallbackEmoji: '👟',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M12 40V25L23 25L31 35H47C51 35 52 38 52 41V45H12V40Z" fill={KP.green} />
        <rect x="12" y="42" width="40" height="5" rx="2.5" fill={KP.white} />
        <path d="M23 22C21 17 28 16 29 22M29 22C31 17 37 18 33 23" fill="none" stroke={KP.amber} strokeWidth="2.8" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:lonchera-1',
    scope: 'task',
    category: 'autonomia',
    group: 'lonchera',
    variant: 1,
    name: 'Preparar lonchera',
    keywords: 'lonchera merienda colegio comida preparar autonomia',
    fallbackEmoji: '🍱',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M25 22V16C25 13 39 13 39 16V22" fill="none" strokeWidth="3.2" />
        <rect x="13" y="22" width="38" height="27" rx="7" fill={KP.amber} />
        <rect x="19" y="28" width="26" height="15" rx="4" fill={KP.sun} />
        <circle cx="32" cy="35" r="3.2" fill={KP.coralL} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:lonchera-2',
    scope: 'task',
    category: 'autonomia',
    group: 'lonchera',
    variant: 2,
    name: 'Sándwich escolar',
    keywords: 'sandwich merienda lonchera desayuno preparar colegio',
    fallbackEmoji: '🥪',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M13 39L32 16L51 39H13Z" fill={KP.gold} />
        <path d="M16 39L32 21L48 39" fill={KP.honey} />
        <path d="M14 39Q22 44 32 39T50 39" fill="none" stroke={KP.green} strokeWidth="4" />
        <rect x="13" y="42" width="38" height="6" rx="3" fill={KP.gold} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:listo-1',
    scope: 'task',
    category: 'autonomia',
    group: 'listo',
    variant: 1,
    name: 'Mochila preparada',
    keywords: 'mochila lista salir colegio agenda autonomia',
    fallbackEmoji: '🎒',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <rect x="16" y="18" width="30" height="32" rx="9" fill={KP.skyD} />
        <rect x="21" y="32" width="20" height="12" rx="4" fill={KP.white} />
        <circle cx="46" cy="20" r="9" fill={KP.green} />
        <path d="M42 20L45 23L50 17" fill="none" stroke={KP.white} strokeWidth="2.8" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:listo-2',
    scope: 'task',
    category: 'autonomia',
    group: 'listo',
    variant: 2,
    name: 'Llaves y puerta',
    keywords: 'salir listo puntualidad puerta casa autonomia',
    fallbackEmoji: '🚪',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <rect x="19" y="12" width="26" height="40" rx="4" fill={KP.gold} />
        <rect x="24" y="17" width="16" height="13" rx="2" fill={KP.honey} strokeWidth="2" />
        <circle cx="39" cy="36" r="2.6" fill={KP.ink} stroke="none" />
        <Sparkle x={49} y={20} r={4} />
      </KpSvg>
    ),
  },

  // === TECNOLOGÍA Y PANTALLA ===
  {
    id: 'svg:apagar-1',
    scope: 'task',
    category: 'tecnologia',
    group: 'apagar',
    variant: 1,
    name: 'Apagar tablet a tiempo',
    keywords: 'apagar tablet pantalla celular limite descanso tecnologia',
    fallbackEmoji: '📵',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <rect x="18" y="12" width="28" height="40" rx="6" fill={KP.white} />
        <rect x="22" y="17" width="20" height="26" rx="3" fill={KP.slateL} stroke="none" />
        <circle cx="32" cy="30" r="8" fill={KP.coralL} />
        <path d="M32 25V30" stroke={KP.white} strokeWidth="2.8" />
        <circle cx="32" cy="48" r="1.8" fill={KP.ink} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:apagar-2',
    scope: 'task',
    category: 'tecnologia',
    group: 'apagar',
    variant: 2,
    name: 'Botón de pausa / apagar',
    keywords: 'apagar boton descanso pantalla pausa tecnologia',
    fallbackEmoji: '⏹️',
    render: () => (
      <KpSvg bg={KP.honey}>
        <circle cx="32" cy="32" r="18" fill={KP.coralL} />
        <path d="M32 18V30" stroke={KP.white} strokeWidth="4.2" />
        <path d="M23 24C19 29 20 38 26 42C32 46 40 44 43 38C46 32 45 27 41 24" fill="none" stroke={KP.white} strokeWidth="3.8" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cargar-1',
    scope: 'task',
    category: 'tecnologia',
    group: 'cargar',
    variant: 1,
    name: 'Cargar batería',
    keywords: 'cargar bateria cargador tablet celular tecnologia',
    fallbackEmoji: '🔋',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="13" y="21" width="34" height="22" rx="5" fill={KP.white} />
        <rect x="47" y="27" width="5" height="10" rx="2" fill={KP.slate} />
        <rect x="17" y="25" width="22" height="14" rx="2.5" fill={KP.green} stroke="none" />
        <path d="M30 23L25 32H30L28 40L35 30H30L30 23Z" fill={KP.sun} strokeWidth="1.8" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cargar-2',
    scope: 'task',
    category: 'tecnologia',
    group: 'cargar',
    variant: 2,
    name: 'Guardar cable / enchufe',
    keywords: 'enchufe cable cargar dispositivo ordenar tecnologia',
    fallbackEmoji: '🔌',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M26 14V23M38 14V23" stroke={KP.slate} strokeWidth="4" />
        <rect x="20" y="22" width="24" height="17" rx="6" fill={KP.skyD} />
        <path d="M32 39V46C32 50 40 50 40 46" fill="none" strokeWidth="3.4" />
        <Sparkle x={48} y={19} r={4} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:descanso-tv-1',
    scope: 'task',
    category: 'tecnologia',
    group: 'descanso-tv',
    variant: 1,
    name: 'Descanso visual',
    keywords: 'ojos descansar pantalla tv apagar vista tecnologia',
    fallbackEmoji: '👀',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <rect x="13" y="19" width="38" height="26" rx="6" fill={KP.slateL} />
        <path d="M22 32C26 27 38 27 42 32" fill="none" stroke={KP.ink} strokeWidth="3" />
        <path d="M25 36L23 39M32 37V40M39 36L41 39" stroke={KP.ink} strokeWidth="2.4" />
        <path d="M24 50H40" strokeWidth="3" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:descanso-tv-2',
    scope: 'task',
    category: 'tecnologia',
    group: 'descanso-tv',
    variant: 2,
    name: 'Modo sin pantallas',
    keywords: 'sin pantallas descanso leer jugar desconectar tecnologia',
    fallbackEmoji: '🌿',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <circle cx="32" cy="32" r="18" fill={KP.white} />
        <path d="M22 42C22 28 32 18 44 18C44 30 35 42 22 42Z" fill={KP.green} />
        <path d="M22 42L36 26" stroke={KP.mintL} strokeWidth="2.4" />
      </KpSvg>
    ),
  },

  // === INSTRUMENTOS Y DEPORTE ===
  {
    id: 'svg:natacion-1',
    scope: 'task',
    category: 'deporte_musica',
    group: 'natacion',
    variant: 1,
    name: 'Clase de natación',
    keywords: 'natacion nadar piscina clase deporte agua',
    fallbackEmoji: '🏊',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <circle cx="32" cy="24" r="9" fill={KP.coralL} />
        <rect x="23" y="25" width="18" height="7" rx="3.5" fill={KP.skyD} />
        <path d="M10 42Q18 37 26 42T42 42T54 42" fill="none" stroke={KP.blue} strokeWidth="3.5" />
        <path d="M10 49Q18 44 26 49T42 49T54 49" fill="none" stroke={KP.skyD} strokeWidth="3" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:natacion-2',
    scope: 'task',
    category: 'deporte_musica',
    group: 'natacion',
    variant: 2,
    name: 'Gorro y gafas',
    keywords: 'natacion piscina deporte agua entrenar',
    fallbackEmoji: '🥽',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <rect x="13" y="25" width="17" height="15" rx="6" fill={KP.sun} />
        <rect x="34" y="25" width="17" height="15" rx="6" fill={KP.sun} />
        <path d="M30 32H34M10 32H13M51 32H54" strokeWidth="3" />
        <Sparkle x={32} y={16} r={4} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:futbol-t-1',
    scope: 'task',
    category: 'deporte_musica',
    group: 'futbol-t',
    variant: 1,
    name: 'Entrenar fútbol',
    keywords: 'futbol entrenar practica deporte balon cancha',
    fallbackEmoji: '⚽',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <circle cx="32" cy="32" r="18" fill={KP.white} />
        <path d="M32 23L39 28L36 37H28L25 28L32 23Z" fill={KP.green} />
        <path d="M32 14V23M49 26L39 28M43 46L36 37M21 46L28 37M15 26L25 28" strokeWidth="2.2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:futbol-t-2',
    scope: 'task',
    category: 'deporte_musica',
    group: 'futbol-t',
    variant: 2,
    name: 'Bota deportiva',
    keywords: 'futbol guayos deporte entrenar partido',
    fallbackEmoji: '👟',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M12 39V25H23L30 35H47C51 35 52 38 52 41V44H12V39Z" fill={KP.amber} />
        <path d="M17 44V49M28 44V49M40 44V49M48 44V49" strokeWidth="3" />
        <Sparkle x={44} y={20} r={4.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:karate-1',
    scope: 'task',
    category: 'deporte_musica',
    group: 'karate',
    variant: 1,
    name: 'Karate / Kimono',
    keywords: 'karate artes marciales judo taekwondo deporte clase',
    fallbackEmoji: '🥋',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M21 15L11 25L18 32L23 28V49H41V28L46 32L53 25L43 15H36L32 26L28 15H21Z" fill={KP.white} />
        <rect x="21" y="34" width="22" height="5" fill={KP.ink} stroke="none" />
        <path d="M31 39L27 49M33 39L37 49" stroke={KP.ink} strokeWidth="3.8" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:karate-2',
    scope: 'task',
    category: 'deporte_musica',
    group: 'karate',
    variant: 2,
    name: 'Cinturón de logro',
    keywords: 'karate cinturon disciplina deporte artes marciales',
    fallbackEmoji: '🥋',
    render: () => (
      <KpSvg bg={KP.honey}>
        <rect x="11" y="24" width="42" height="10" rx="5" fill={KP.amber} />
        <rect x="27" y="22" width="10" height="14" rx="3" fill={KP.gold} />
        <path d="M29 36L21 49M35 36L43 49" stroke={KP.amber} strokeWidth="6" />
        <path d="M29 36L21 49M35 36L43 49" stroke={KP.ink} strokeWidth="2.4" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:teclado-1',
    scope: 'task',
    category: 'deporte_musica',
    group: 'teclado',
    variant: 1,
    name: 'Piano / Teclado',
    keywords: 'piano teclado musica practicar clase instrumento',
    fallbackEmoji: '🎹',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <rect x="11" y="19" width="42" height="28" rx="5" fill={KP.white} />
        <path d="M21 19V47M32 19V47M43 19V47" strokeWidth="2.2" />
        <rect x="18" y="19" width="6" height="16" rx="1.5" fill={KP.ink} stroke="none" />
        <rect x="29" y="19" width="6" height="16" rx="1.5" fill={KP.ink} stroke="none" />
        <rect x="40" y="19" width="6" height="16" rx="1.5" fill={KP.ink} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:teclado-2',
    scope: 'task',
    category: 'deporte_musica',
    group: 'teclado',
    variant: 2,
    name: 'Violín clásico',
    keywords: 'violin musica instrumento practicar clase cuerda',
    fallbackEmoji: '🎻',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M36 28L49 15" stroke={KP.brown} strokeWidth="5.5" />
        <circle cx="24" cy="40" r="10" fill={KP.orange} />
        <circle cx="31" cy="31" r="7" fill={KP.orange} />
        <path d="M14 21L43 49" stroke={KP.ink} strokeWidth="2.2" />
        <Sparkle x={17} y={16} r={4} fill={KP.sky} />
      </KpSvg>
    ),
  },
];
