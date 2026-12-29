import React from 'react';
import { KP, KpSvg, CuteFace, Sparkle } from './svgPrimitives';

export const CHILD_AVATAR_CATEGORIES = [
  { id: 'all', label: 'Todos', emoji: '✨' },
  { id: 'animales', label: 'Animales', emoji: '🦁' },
  { id: 'fantasia', label: 'Fantasía y Héroes', emoji: '🚀' },
  { id: 'deportes_arte', label: 'Deporte y Arte', emoji: '⚽' },
];

export const TUTOR_AVATAR_CATEGORIES = [
  { id: 'all', label: 'Todos', emoji: '✨' },
  { id: 'familia', label: 'Familia y Tutores', emoji: '👨‍👩‍👧' },
];

export const CHILD_AVATAR_ICONS = [
  // === ANIMALES ===
  {
    id: 'svg:leon-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'leon',
    variant: 1,
    name: 'León valiente',
    keywords: 'leon animal niño avatar rey melena',
    fallbackEmoji: '🦁',
    render: () => (
      <KpSvg bg={KP.honey}>
        <circle cx="32" cy="33" r="19" fill={KP.orange} />
        <circle cx="20" cy="21" r="5" fill={KP.gold} />
        <circle cx="44" cy="21" r="5" fill={KP.gold} />
        <circle cx="32" cy="34" r="13" fill={KP.sun} />
        <CuteFace ey={32} my={39} />
        <path d="M29.5 36H34.5L32 38.5Z" fill={KP.brown} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:leon-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'leon',
    variant: 2,
    name: 'León coronado',
    keywords: 'leon corona rey animal avatar',
    fallbackEmoji: '🦁',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <circle cx="32" cy="35" r="17" fill={KP.amber} />
        <circle cx="32" cy="36" r="12" fill={KP.gold} />
        <path d="M23 20L25 13L32 18L39 13L41 20Z" fill={KP.sun} />
        <CuteFace ey={34} my={41} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:unicornio-1',
    scope: 'avatar_child',
    category: 'fantasia',
    group: 'unicornio',
    variant: 1,
    name: 'Unicornio arcoíris',
    keywords: 'unicornio magia arcoiris niña niño avatar',
    fallbackEmoji: '🦄',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M32 9L27 23H37L32 9Z" fill={KP.sun} />
        <path d="M20 26L17 17L26 22M44 26L47 17L38 22" fill={KP.white} />
        <circle cx="32" cy="35" r="14" fill={KP.white} />
        <path d="M20 27C25 22 39 22 44 27" stroke={KP.violet} strokeWidth="4" fill="none" />
        <CuteFace ey={34} my={41} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:unicornio-2',
    scope: 'avatar_child',
    category: 'fantasia',
    group: 'unicornio',
    variant: 2,
    name: 'Unicornio estrella',
    keywords: 'unicornio magia estrella pastel avatar',
    fallbackEmoji: '🦄',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M32 10L28 24H36L32 10Z" fill={KP.gold} />
        <circle cx="32" cy="35" r="14" fill={KP.roseL} />
        <CuteFace ey={34} my={41} />
        <Sparkle x={49} y={18} r={4.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:panda-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'panda',
    variant: 1,
    name: 'Panda tierno',
    keywords: 'panda oso blanco negro animal avatar',
    fallbackEmoji: '🐼',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <circle cx="19" cy="20" r="6" fill={KP.ink} />
        <circle cx="45" cy="20" r="6" fill={KP.ink} />
        <circle cx="32" cy="34" r="15" fill={KP.white} />
        <ellipse cx="25" cy="33" rx="4.5" ry="5.5" fill={KP.ink} stroke="none" />
        <ellipse cx="39" cy="33" rx="4.5" ry="5.5" fill={KP.ink} stroke="none" />
        <circle cx="25" cy="32" r="1.8" fill={KP.white} stroke="none" />
        <circle cx="39" cy="32" r="1.8" fill={KP.white} stroke="none" />
        <circle cx="32" cy="39" r="2.4" fill={KP.ink} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:panda-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'panda',
    variant: 2,
    name: 'Panda con bambú',
    keywords: 'panda bambu verde animal tierno avatar',
    fallbackEmoji: '🐼',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <circle cx="20" cy="21" r="5.5" fill={KP.ink} />
        <circle cx="44" cy="21" r="5.5" fill={KP.ink} />
        <circle cx="32" cy="35" r="14" fill={KP.white} />
        <path d="M46 47L51 31" stroke={KP.green} strokeWidth="4" />
        <ellipse cx="26" cy="34" rx="4" ry="5" fill={KP.ink} stroke="none" />
        <ellipse cx="38" cy="34" rx="4" ry="5" fill={KP.ink} stroke="none" />
        <circle cx="26" cy="33" r="1.5" fill={KP.white} stroke="none" />
        <circle cx="38" cy="33" r="1.5" fill={KP.white} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:zorro-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'zorro',
    variant: 1,
    name: 'Zorro astuto',
    keywords: 'zorro naranja animal bosque avatar',
    fallbackEmoji: '🦊',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M16 32L18 14L30 23M48 32L46 14L34 23" fill={KP.orange} />
        <path d="M14 33C14 23 23 20 32 20C41 20 50 23 50 33C50 43 41 49 32 49C23 49 14 43 14 33Z" fill={KP.orange} />
        <path d="M16 36C22 36 27 40 32 48C37 40 42 36 48 36C46 45 39 49 32 49C25 49 18 45 16 36Z" fill={KP.white} stroke="none" />
        <CuteFace ey={32} my={39} cheeks={false} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:zorro-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'zorro',
    variant: 2,
    name: 'Zorrito sonriente',
    keywords: 'zorro animal alegre bosque avatar',
    fallbackEmoji: '🦊',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M17 29L17 15L29 22M47 29L47 15L35 22" fill={KP.coralL} />
        <circle cx="32" cy="34" r="15" fill={KP.peach} />
        <CuteFace ey={32} my={39} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:tigre-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'tigre',
    variant: 1,
    name: 'Tigre fuerte',
    keywords: 'tigre felino rayas naranja animal avatar',
    fallbackEmoji: '🐯',
    render: () => (
      <KpSvg bg={KP.honey}>
        <circle cx="19" cy="21" r="5.5" fill={KP.amber} />
        <circle cx="45" cy="21" r="5.5" fill={KP.amber} />
        <circle cx="32" cy="34" r="15" fill={KP.orange} />
        <path d="M29 20L32 26L35 20M18 33H23M41 33H46" strokeWidth="2.6" />
        <CuteFace ey={33} my={40} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:tigre-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'tigre',
    variant: 2,
    name: 'Tigrito dorado',
    keywords: 'tigre dorado rayas animal avatar',
    fallbackEmoji: '🐯',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <circle cx="20" cy="22" r="5" fill={KP.gold} />
        <circle cx="44" cy="22" r="5" fill={KP.gold} />
        <circle cx="32" cy="35" r="14" fill={KP.gold} />
        <path d="M32 22V27M26 24L28 28M38 24L36 28" stroke={KP.brown} strokeWidth="2.6" />
        <CuteFace ey={34} my={41} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:delfin-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'delfin',
    variant: 1,
    name: 'Delfín saltando',
    keywords: 'delfin mar oceano azul agua animal avatar',
    fallbackEmoji: '🐬',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M16 42C18 27 30 16 43 19C49 21 51 26 48 31C42 30 34 33 27 42C24 46 18 46 16 42Z" fill={KP.skyD} />
        <path d="M29 22L27 14L35 20" fill={KP.skyD} />
        <circle cx="40" cy="24" r="2" fill={KP.ink} stroke="none" />
        <path d="M12 49Q22 44 32 49T52 49" fill="none" stroke={KP.blue} strokeWidth="3" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:delfin-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'delfin',
    variant: 2,
    name: 'Ballenita feliz',
    keywords: 'ballena delfin mar agua azul animal avatar',
    fallbackEmoji: '🐳',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <path d="M32 21V15M32 15C29 12 26 14 27 16M32 15C35 12 38 14 37 16" fill="none" stroke={KP.skyD} strokeWidth="2.4" />
        <path d="M14 35C14 25 22 21 32 21C42 21 50 26 50 36C50 44 43 48 32 48C21 48 14 43 14 35Z" fill={KP.sky} />
        <CuteFace ey={34} my={40} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:dino-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'dino',
    variant: 1,
    name: 'Dino verde',
    keywords: 'dinosaurio dino verde animal niño avatar',
    fallbackEmoji: '🦖',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M26 19L29 12L33 18L38 12L40 20" fill={KP.sun} />
        <rect x="18" y="21" width="28" height="26" rx="12" fill={KP.green} />
        <CuteFace ey={32} my={39} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:dino-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'dino',
    variant: 2,
    name: 'Dino azul',
    keywords: 'dinosaurio dino azul amigo avatar',
    fallbackEmoji: '🦕',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M20 26L14 22L20 33M24 20L24 13L31 19" fill={KP.amber} />
        <circle cx="33" cy="34" r="15" fill={KP.skyD} />
        <CuteFace ey={33} my={40} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:gatito-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'gatito',
    variant: 1,
    name: 'Gatito pastel',
    keywords: 'gato gatito mascota animal tierno avatar',
    fallbackEmoji: '🐱',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M19 28L18 14L29 22M45 28L46 14L35 22" fill={KP.white} />
        <circle cx="32" cy="34" r="14" fill={KP.white} />
        <CuteFace ey={33} my={39} />
        <path d="M14 34H20M15 39H21M44 34H50M43 39H49" strokeWidth="2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:gatito-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'gatito',
    variant: 2,
    name: 'Gatito miel',
    keywords: 'gato naranja miel mascota animal avatar',
    fallbackEmoji: '😺',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M18 28L16 14L28 21M46 28L48 14L36 21" fill={KP.gold} />
        <circle cx="32" cy="34" r="14" fill={KP.gold} />
        <CuteFace ey={33} my={39} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:perrito-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'perrito',
    variant: 1,
    name: 'Perrito orejón',
    keywords: 'perro perrito cachorro mascota animal avatar',
    fallbackEmoji: '🐶',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <ellipse cx="17" cy="31" rx="6" ry="12" fill={KP.brown} />
        <ellipse cx="47" cy="31" rx="6" ry="12" fill={KP.brown} />
        <circle cx="32" cy="33" r="14" fill={KP.brownL} />
        <CuteFace ey={31} my={39} />
        <circle cx="32" cy="36" r="2.2" fill={KP.ink} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:perrito-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'perrito',
    variant: 2,
    name: 'Perrito crema',
    keywords: 'perro crema mascota amigo animal avatar',
    fallbackEmoji: '🐕',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <ellipse cx="18" cy="28" rx="6" ry="11" fill={KP.gold} />
        <ellipse cx="46" cy="28" rx="6" ry="11" fill={KP.gold} />
        <circle cx="32" cy="33" r="14" fill={KP.honey} />
        <CuteFace ey={31} my={39} />
        <circle cx="32" cy="36" r="2.2" fill={KP.ink} stroke="none" />
      </KpSvg>
    ),
  },

  // === FANTASÍA Y HÉROES ===
  {
    id: 'svg:cohete-1',
    scope: 'avatar_child',
    category: 'fantasia',
    group: 'cohete',
    variant: 1,
    name: 'Cohete espacial',
    keywords: 'cohete espacio astronauta nave avatar niño',
    fallbackEmoji: '🚀',
    render: () => (
      <KpSvg bg={KP.ink}>
        <path d="M32 10C41 18 42 32 40 42H24C22 32 23 18 32 10Z" fill={KP.white} />
        <path d="M24 34L14 45H24M40 34L50 45H40" fill={KP.coralL} />
        <circle cx="32" cy="28" r="5" fill={KP.skyD} />
        <path d="M28 43L32 53L36 43Z" fill={KP.amber} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cohete-2',
    scope: 'avatar_child',
    category: 'fantasia',
    group: 'cohete',
    variant: 2,
    name: 'Astronauta feliz',
    keywords: 'astronauta espacio casco estrella avatar',
    fallbackEmoji: '🧑‍🚀',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <circle cx="32" cy="33" r="17" fill={KP.white} />
        <rect x="20" y="23" width="24" height="19" rx="9" fill={KP.ink} />
        <circle cx="27" cy="32" r="2.4" fill={KP.sky} stroke="none" />
        <circle cx="37" cy="32" r="2.4" fill={KP.sky} stroke="none" />
        <path d="M28 37C30 39 34 39 36 37" stroke={KP.sun} strokeWidth="2.2" fill="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:robot-1',
    scope: 'avatar_child',
    category: 'fantasia',
    group: 'robot',
    variant: 1,
    name: 'Robot amigo',
    keywords: 'robot tecnologia futuro juego avatar',
    fallbackEmoji: '🤖',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <path d="M32 18V12" strokeWidth="3" />
        <circle cx="32" cy="11" r="3" fill={KP.coralL} />
        <rect x="16" y="19" width="32" height="29" rx="8" fill={KP.sky} />
        <rect x="22" y="26" width="20" height="10" rx="4" fill={KP.white} />
        <circle cx="27" cy="31" r="2.2" fill={KP.ink} stroke="none" />
        <circle cx="37" cy="31" r="2.2" fill={KP.ink} stroke="none" />
        <path d="M26 42H38" strokeWidth="2.6" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:robot-2',
    scope: 'avatar_child',
    category: 'fantasia',
    group: 'robot',
    variant: 2,
    name: 'Robot dorado',
    keywords: 'robot dorado estrella tecnologia avatar',
    fallbackEmoji: '🤖',
    render: () => (
      <KpSvg bg={KP.honey}>
        <rect x="18" y="20" width="28" height="28" rx="8" fill={KP.gold} />
        <rect x="11" y="29" width="7" height="10" rx="3" fill={KP.coralL} />
        <rect x="46" y="29" width="7" height="10" rx="3" fill={KP.coralL} />
        <circle cx="26" cy="32" r="3" fill={KP.white} />
        <circle cx="38" cy="32" r="3" fill={KP.white} />
        <path d="M27 41H37" strokeWidth="2.6" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:estrella-1',
    scope: 'avatar_child',
    category: 'fantasia',
    group: 'estrella',
    variant: 1,
    name: 'Estrella sonriente',
    keywords: 'estrella brillo magia campeon avatar',
    fallbackEmoji: '⭐',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M32 10L38.5 23.5L53 25.5L42.5 35.8L45 50L32 43L19 50L21.5 35.8L11 25.5L25.5 23.5L32 10Z" fill={KP.amber} />
        <CuteFace ey={31} my={37} eyeR={2.1} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:estrella-2',
    scope: 'avatar_child',
    category: 'fantasia',
    group: 'estrella',
    variant: 2,
    name: 'Arcoíris feliz',
    keywords: 'arcoiris colores alegria magia avatar',
    fallbackEmoji: '🌈',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M12 44C12 28 21 18 32 18C43 18 52 28 52 44" fill="none" stroke={KP.coralL} strokeWidth="6" />
        <path d="M18 44C18 31 24 24 32 24C40 24 46 31 46 44" fill="none" stroke={KP.sun} strokeWidth="6" />
        <path d="M24 44C24 35 28 30 32 30C36 30 40 35 40 44" fill="none" stroke={KP.mint} strokeWidth="6" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:corona-1',
    scope: 'avatar_child',
    category: 'fantasia',
    group: 'corona',
    variant: 1,
    name: 'Corona real',
    keywords: 'corona rey reina princesa principe avatar',
    fallbackEmoji: '👑',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M13 44L17 20L27 30L32 15L37 30L47 20L51 44H13Z" fill={KP.gold} />
        <circle cx="32" cy="36" r="4" fill={KP.coralL} />
        <Sparkle x={49} y={14} r={4} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:corona-2',
    scope: 'avatar_child',
    category: 'fantasia',
    group: 'corona',
    variant: 2,
    name: 'Super estrella',
    keywords: 'super heroe rayo energia estrella avatar',
    fallbackEmoji: '⚡',
    render: () => (
      <KpSvg bg={KP.honey}>
        <circle cx="32" cy="32" r="18" fill={KP.skyD} />
        <path d="M35 16L22 34H32L29 48L42 30H32L35 16Z" fill={KP.sun} />
      </KpSvg>
    ),
  },

  // === MÁS ANIMALES ===
  {
    id: 'svg:conejo-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'conejo',
    variant: 1,
    name: 'Conejo blanco',
    keywords: 'conejo conejito orejas animal tierno avatar',
    fallbackEmoji: '🐰',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <ellipse cx="24" cy="19" rx="5" ry="11" fill={KP.white} />
        <ellipse cx="40" cy="19" rx="5" ry="11" fill={KP.white} />
        <ellipse cx="24" cy="19" rx="2.4" ry="7" fill={KP.rose} stroke="none" />
        <ellipse cx="40" cy="19" rx="2.4" ry="7" fill={KP.rose} stroke="none" />
        <circle cx="32" cy="36" r="14" fill={KP.white} />
        <CuteFace ey={35} my={41} />
        <circle cx="32" cy="38" r="2" fill={KP.rose} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:conejo-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'conejo',
    variant: 2,
    name: 'Conejito lavanda',
    keywords: 'conejo pastel lavanda orejas animal avatar',
    fallbackEmoji: '🐇',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <ellipse cx="23" cy="20" rx="5" ry="11" transform="rotate(-12 23 20)" fill={KP.honey} />
        <ellipse cx="41" cy="20" rx="5" ry="11" transform="rotate(12 41 20)" fill={KP.honey} />
        <circle cx="32" cy="36" r="14" fill={KP.honey} />
        <CuteFace ey={35} my={41} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:buho-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'buho',
    variant: 1,
    name: 'Búho sabio',
    keywords: 'buho lechuza ave sabio bosque animal avatar',
    fallbackEmoji: '🦉',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M18 24L16 14L26 20M46 24L48 14L38 20" fill={KP.brown} />
        <ellipse cx="32" cy="35" rx="16" ry="15" fill={KP.brownL} />
        <circle cx="25" cy="32" r="6" fill={KP.white} />
        <circle cx="39" cy="32" r="6" fill={KP.white} />
        <circle cx="25" cy="32" r="2.6" fill={KP.ink} stroke="none" />
        <circle cx="39" cy="32" r="2.6" fill={KP.ink} stroke="none" />
        <path d="M29 37H35L32 42Z" fill={KP.amber} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:buho-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'buho',
    variant: 2,
    name: 'Búho azul',
    keywords: 'buho noche estrellas ave animal avatar',
    fallbackEmoji: '🦉',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <ellipse cx="32" cy="35" rx="16" ry="15" fill={KP.skyD} />
        <circle cx="25" cy="31" r="6" fill={KP.sun} />
        <circle cx="39" cy="31" r="6" fill={KP.sun} />
        <circle cx="25" cy="31" r="2.5" fill={KP.ink} stroke="none" />
        <circle cx="39" cy="31" r="2.5" fill={KP.ink} stroke="none" />
        <path d="M29 37H35L32 42Z" fill={KP.orange} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:oso-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'oso',
    variant: 1,
    name: 'Osito miel',
    keywords: 'oso osito peluche miel bosque animal avatar',
    fallbackEmoji: '🐻',
    render: () => (
      <KpSvg bg={KP.honey}>
        <circle cx="19" cy="20" r="6" fill={KP.brown} />
        <circle cx="45" cy="20" r="6" fill={KP.brown} />
        <circle cx="32" cy="34" r="15" fill={KP.brown} />
        <ellipse cx="32" cy="38" rx="7" ry="5.5" fill={KP.brownL} stroke="none" />
        <CuteFace ey={31} my={40} cheeks={false} />
        <circle cx="32" cy="36" r="2.2" fill={KP.ink} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:oso-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'oso',
    variant: 2,
    name: 'Oso polar',
    keywords: 'oso polar nieve blanco frio animal avatar',
    fallbackEmoji: '🐻‍❄️',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <circle cx="19" cy="21" r="5.5" fill={KP.white} />
        <circle cx="45" cy="21" r="5.5" fill={KP.white} />
        <circle cx="32" cy="35" r="15" fill={KP.white} />
        <CuteFace ey={32} my={40} />
        <circle cx="32" cy="37" r="2.3" fill={KP.ink} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:pinguino-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'pinguino',
    variant: 1,
    name: 'Pingüino feliz',
    keywords: 'pinguino frio nieve hielo ave animal avatar',
    fallbackEmoji: '🐧',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <ellipse cx="32" cy="35" rx="15" ry="17" fill={KP.ink} />
        <ellipse cx="32" cy="38" rx="10" ry="12" fill={KP.white} stroke="none" />
        <circle cx="27" cy="29" r="2.3" fill={KP.ink} stroke="none" />
        <circle cx="37" cy="29" r="2.3" fill={KP.ink} stroke="none" />
        <path d="M28 33H36L32 38Z" fill={KP.amber} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:pinguino-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'pinguino',
    variant: 2,
    name: 'Pingüino bufanda',
    keywords: 'pinguino invierno bufanda tierno animal avatar',
    fallbackEmoji: '🐧',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <ellipse cx="32" cy="35" rx="15" ry="16" fill={KP.ink} />
        <ellipse cx="32" cy="39" rx="10" ry="11" fill={KP.white} stroke="none" />
        <rect x="19" y="38" width="26" height="6" rx="3" fill={KP.coralL} />
        <circle cx="27" cy="29" r="2.2" fill={KP.ink} stroke="none" />
        <circle cx="37" cy="29" r="2.2" fill={KP.ink} stroke="none" />
        <path d="M28 33H36L32 37Z" fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:rana-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'rana',
    variant: 1,
    name: 'Ranita verde',
    keywords: 'rana sapo verde saltar animal charca avatar',
    fallbackEmoji: '🐸',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <circle cx="21" cy="22" r="7" fill={KP.green} />
        <circle cx="43" cy="22" r="7" fill={KP.green} />
        <ellipse cx="32" cy="36" rx="17" ry="13" fill={KP.green} />
        <circle cx="21" cy="22" r="3" fill={KP.white} />
        <circle cx="43" cy="22" r="3" fill={KP.white} />
        <circle cx="21" cy="22" r="1.5" fill={KP.ink} stroke="none" />
        <circle cx="43" cy="22" r="1.5" fill={KP.ink} stroke="none" />
        <path d="M24 38C28 43 36 43 40 38" fill="none" strokeWidth="2.8" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:rana-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'rana',
    variant: 2,
    name: 'Ranita corona',
    keywords: 'rana principe corona cuento animal avatar',
    fallbackEmoji: '🐸',
    render: () => (
      <KpSvg bg={KP.honey}>
        <circle cx="21" cy="25" r="6" fill={KP.mint} />
        <circle cx="43" cy="25" r="6" fill={KP.mint} />
        <ellipse cx="32" cy="38" rx="16" ry="12" fill={KP.mint} />
        <path d="M26 20L28 13L32 17L36 13L38 20Z" fill={KP.sun} />
        <CuteFace ey={36} my={42} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:mariposa-1',
    scope: 'avatar_child',
    category: 'animales',
    group: 'mariposa',
    variant: 1,
    name: 'Mariposa rosa',
    keywords: 'mariposa alas flores volar animal avatar',
    fallbackEmoji: '🦋',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <ellipse cx="20" cy="25" rx="10" ry="9" fill={KP.rose} />
        <ellipse cx="44" cy="25" rx="10" ry="9" fill={KP.rose} />
        <ellipse cx="22" cy="40" rx="8" ry="7" fill={KP.sun} />
        <ellipse cx="42" cy="40" rx="8" ry="7" fill={KP.sun} />
        <rect x="29" y="20" width="6" height="28" rx="3" fill={KP.ink} />
        <path d="M29 20L24 13M35 20L40 13" strokeWidth="2.4" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:mariposa-2',
    scope: 'avatar_child',
    category: 'animales',
    group: 'mariposa',
    variant: 2,
    name: 'Mariposa azul',
    keywords: 'mariposa azul cielo magia insecto avatar',
    fallbackEmoji: '🦋',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <ellipse cx="20" cy="26" rx="10" ry="9" fill={KP.skyD} />
        <ellipse cx="44" cy="26" rx="10" ry="9" fill={KP.skyD} />
        <ellipse cx="22" cy="40" rx="8" ry="7" fill={KP.lav} />
        <ellipse cx="42" cy="40" rx="8" ry="7" fill={KP.lav} />
        <rect x="29" y="20" width="6" height="28" rx="3" fill={KP.ink} />
        <Sparkle x={15} y={14} r={3.5} />
      </KpSvg>
    ),
  },

  // === DEPORTE Y ARTE ===
  {
    id: 'svg:futbolista-1',
    scope: 'avatar_child',
    category: 'deportes_arte',
    group: 'futbolista',
    variant: 1,
    name: 'Futbolista estrella',
    keywords: 'futbolista futbol deporte balon niño niña avatar',
    fallbackEmoji: '⚽',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M16 51C16 42 23 38 32 38C41 38 48 42 48 51" fill={KP.green} />
        <circle cx="32" cy="27" r="11" fill={KP.skin1} />
        <path d="M21 24C22 17 27 14 32 14C38 14 42 18 43 24Z" fill={KP.brown} />
        <circle cx="46" cy="42" r="7" fill={KP.white} />
        <CuteFace ey={27} my={32} eyeR={1.9} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:futbolista-2',
    scope: 'avatar_child',
    category: 'deportes_arte',
    group: 'futbolista',
    variant: 2,
    name: 'Campeona deportiva',
    keywords: 'futbol deporte campeona atleta niña avatar',
    fallbackEmoji: '🏅',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M16 51C16 42 23 38 32 38C41 38 48 42 48 51" fill={KP.skyD} />
        <circle cx="32" cy="27" r="11" fill={KP.skin3} />
        <path d="M20 25C20 16 26 13 32 13C38 13 44 16 44 25C40 21 24 21 20 25Z" fill={KP.ink} />
        <Sparkle x={48} y={17} r={5} fill={KP.sun} />
        <CuteFace ey={27} my={32} eyeR={1.9} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:bailarina-1',
    scope: 'avatar_child',
    category: 'deportes_arte',
    group: 'bailarina',
    variant: 1,
    name: 'Bailarina clásica',
    keywords: 'bailarina ballet danza arte musica niña avatar',
    fallbackEmoji: '🩰',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <circle cx="32" cy="14" r="5" fill={KP.brown} />
        <path d="M19 49L26 37H38L45 49H19Z" fill={KP.rose} />
        <circle cx="32" cy="27" r="11" fill={KP.skin1} />
        <path d="M22 23C25 18 39 18 42 23" fill={KP.brown} />
        <CuteFace ey={27} my={32} eyeR={1.9} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:bailarina-2',
    scope: 'avatar_child',
    category: 'deportes_arte',
    group: 'bailarina',
    variant: 2,
    name: 'Artista creativa',
    keywords: 'artista pintar ballet musica estrella avatar',
    fallbackEmoji: '🎨',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M16 51C16 42 23 38 32 38C41 38 48 42 48 51" fill={KP.violet} />
        <circle cx="32" cy="28" r="11" fill={KP.skin2} />
        <ellipse cx="32" cy="16" rx="13" ry="5" transform="rotate(-10 32 16)" fill={KP.coralL} />
        <CuteFace ey={28} my={33} eyeR={1.9} />
      </KpSvg>
    ),
  },
];

export const TUTOR_AVATAR_ICONS = [
  // === PAPÁ / HOMBRE ===
  {
    id: 'svg:papa-1',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'papa',
    variant: 1,
    name: 'Papá clásico',
    keywords: 'papa padre hombre tutor adulto familia',
    fallbackEmoji: '👨',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.skyD} />
        <circle cx="32" cy="27" r="12" fill={KP.skin1} />
        <path d="M20 25C20 17 26 13 33 13C40 13 44 18 44 25C39 21 26 21 20 25Z" fill={KP.brown} />
        <CuteFace ey={27} my={32} eyeR={2} cheeks={false} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:papa-2',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'papa',
    variant: 2,
    name: 'Papá con gafas',
    keywords: 'papa padre gafas lentes tutor hombre',
    fallbackEmoji: '👨',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.green} />
        <circle cx="32" cy="27" r="12" fill={KP.skin2} />
        <path d="M20 24C21 16 26 13 32 13C38 13 43 16 44 24Z" fill={KP.ink} />
        <rect x="23" y="25" width="7" height="5" rx="2" fill="none" strokeWidth="2.2" />
        <rect x="34" y="25" width="7" height="5" rx="2" fill="none" strokeWidth="2.2" />
        <path d="M30 27H34M29 33C31 35 33 35 35 33" fill="none" strokeWidth="2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:papa-3',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'papa',
    variant: 3,
    name: 'Papá barba',
    keywords: 'papa barba padre tutor hombre familia',
    fallbackEmoji: '🧔',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.amber} />
        <circle cx="32" cy="27" r="12" fill={KP.skin1} />
        <path d="M20 24C21 16 26 13 32 13C38 13 43 16 44 24Z" fill={KP.brown} />
        <path d="M21 29C22 36 26 39 32 39C38 39 42 36 43 29C40 32 24 32 21 29Z" fill={KP.brown} />
        <CuteFace ey={26} my={32} eyeR={1.9} cheeks={false} />
      </KpSvg>
    ),
  },

  // === MAMÁ / MUJER ===
  {
    id: 'svg:mama-1',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'mama',
    variant: 1,
    name: 'Mamá clásica',
    keywords: 'mama madre mujer tutora adulta familia',
    fallbackEmoji: '👩',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M18 28C18 17 24 12 32 12C40 12 46 17 46 28V42H18V28Z" fill={KP.brown} />
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.rose} />
        <circle cx="32" cy="27" r="11" fill={KP.skin1} />
        <CuteFace ey={27} my={32} eyeR={2} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:mama-2',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'mama',
    variant: 2,
    name: 'Mamá moño',
    keywords: 'mama madre moño pelo tutora familia',
    fallbackEmoji: '👩',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <circle cx="32" cy="13" r="6" fill={KP.ink} />
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.violet} />
        <circle cx="32" cy="28" r="11" fill={KP.skin2} />
        <path d="M21 24C24 18 40 18 43 24" fill={KP.ink} />
        <CuteFace ey={28} my={33} eyeR={2} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:mama-3',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'mama',
    variant: 3,
    name: 'Mamá sonrisa',
    keywords: 'mama mujer tutora rubia familia',
    fallbackEmoji: '👩',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M17 29C17 17 24 12 32 12C40 12 47 17 47 29V40H17V29Z" fill={KP.amber} />
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.sky} />
        <circle cx="32" cy="27" r="11" fill={KP.skin1} />
        <CuteFace ey={27} my={32} eyeR={2} />
      </KpSvg>
    ),
  },

  // === ABUELOS / CUIDADORES ===
  {
    id: 'svg:abuelo-1',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'abuelos',
    variant: 1,
    name: 'Abuelo querido',
    keywords: 'abuelo mayor familia tutor adulto',
    fallbackEmoji: '👴',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.slate} />
        <circle cx="32" cy="27" r="12" fill={KP.skin1} />
        <path d="M20 26C21 20 25 18 28 20M44 26C43 20 39 18 36 20" stroke={KP.white} strokeWidth="4.5" />
        <CuteFace ey={27} my={32} eyeR={2} cheeks={false} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:abuelo-2',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'abuelos',
    variant: 2,
    name: 'Abuela querida',
    keywords: 'abuela mayor familia tutora adulta',
    fallbackEmoji: '👵',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <circle cx="32" cy="13" r="6" fill={KP.slateL} />
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.mint} />
        <circle cx="32" cy="28" r="11" fill={KP.skin1} />
        <CuteFace ey={28} my={33} eyeR={2} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cuidador-1',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'cuidador',
    variant: 1,
    name: 'Tutor estrella',
    keywords: 'tutor cuidador profesor tia tio familia',
    fallbackEmoji: '🧑',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.skyD} />
        <circle cx="32" cy="27" r="11" fill={KP.skin3} />
        <path d="M21 24C21 16 26 14 32 14C38 14 43 16 43 24Z" fill={KP.ink} />
        <CuteFace ey={27} my={32} eyeR={2} cheeks={false} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cuidador-2',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'cuidador',
    variant: 2,
    name: 'Familia corazón',
    keywords: 'familia hogar tutor cuidador amor',
    fallbackEmoji: '💛',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M32 49L15 33C9 27 12 16 21 16C26 16 30 19 32 23C34 19 38 16 43 16C52 16 55 27 49 33L32 49Z" fill={KP.gold} />
        <Sparkle x={32} y={31} r={5.5} fill={KP.white} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:papa-4',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'papa',
    variant: 4,
    name: 'Papá rizos',
    keywords: 'papa padre rizos rizado piel oscura tutor hombre',
    fallbackEmoji: '👨‍🦱',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.violet} />
        <circle cx="24" cy="16" r="5" fill={KP.ink} stroke="none" />
        <circle cx="32" cy="14" r="5.5" fill={KP.ink} stroke="none" />
        <circle cx="40" cy="16" r="5" fill={KP.ink} stroke="none" />
        <circle cx="32" cy="27" r="11.5" fill={KP.skin3} />
        <CuteFace ey={27} my={32} eyeR={2} cheeks={false} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:papa-5',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'papa',
    variant: 5,
    name: 'Papá rubio',
    keywords: 'papa rubio padre tutor hombre familia',
    fallbackEmoji: '👱‍♂️',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.skyD} />
        <circle cx="32" cy="27" r="11.5" fill={KP.skin1} />
        <path d="M20 25C20 17 26 13 33 13C40 13 44 18 44 25C39 21 26 21 20 25Z" fill={KP.gold} />
        <CuteFace ey={27} my={32} eyeR={2} cheeks={false} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:mama-4',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'mama',
    variant: 4,
    name: 'Mamá rizos',
    keywords: 'mama rizos rizada piel morena tutora mujer',
    fallbackEmoji: '👩‍🦱',
    render: () => (
      <KpSvg bg={KP.honey}>
        <circle cx="20" cy="26" r="7" fill={KP.ink} />
        <circle cx="44" cy="26" r="7" fill={KP.ink} />
        <circle cx="32" cy="17" r="8" fill={KP.ink} />
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.orange} />
        <circle cx="32" cy="28" r="11" fill={KP.skin3} />
        <CuteFace ey={28} my={33} eyeR={2} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:mama-5',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'mama',
    variant: 5,
    name: 'Mamá pelirroja',
    keywords: 'mama pelirroja gafas mujer tutora familia',
    fallbackEmoji: '👩‍🦰',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M17 29C17 17 24 12 32 12C40 12 47 17 47 29V42H17V29Z" fill={KP.orange} />
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.mint} />
        <circle cx="32" cy="27" r="11" fill={KP.skin1} />
        <rect x="23" y="25" width="7" height="5" rx="2" fill="none" strokeWidth="2.1" />
        <rect x="34" y="25" width="7" height="5" rx="2" fill="none" strokeWidth="2.1" />
        <path d="M30 27H34M29 33C31 35 33 35 35 33" fill="none" strokeWidth="2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cuidador-3',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'cuidador',
    variant: 3,
    name: 'Tía / Niñera feliz',
    keywords: 'tia niñera cuidadora profesora mujer tutora',
    fallbackEmoji: '🧑‍🏫',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.coralL} />
        <circle cx="32" cy="27" r="11" fill={KP.skin2} />
        <path d="M21 24C21 16 26 14 32 14C38 14 43 16 43 24Z" fill={KP.brown} />
        <circle cx="44" cy="28" r="4" fill={KP.brown} />
        <CuteFace ey={27} my={32} eyeR={2} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cuidador-4',
    scope: 'avatar_tutor',
    category: 'familia',
    group: 'cuidador',
    variant: 4,
    name: 'Tutor / Tío gafas',
    keywords: 'tio tutor cuidador profesor adulto gafas',
    fallbackEmoji: '🧑',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M16 51C16 41 23 37 32 37C41 37 48 41 48 51" fill={KP.sky} />
        <circle cx="32" cy="27" r="11" fill={KP.skin2} />
        <path d="M20 24C21 16 26 13 32 13C38 13 43 16 44 24Z" fill={KP.brown} />
        <rect x="23" y="25" width="7" height="5" rx="2" fill="none" strokeWidth="2.1" />
        <rect x="34" y="25" width="7" height="5" rx="2" fill="none" strokeWidth="2.1" />
        <path d="M30 27H34M29 33C31 35 33 35 35 33" fill="none" strokeWidth="2" />
      </KpSvg>
    ),
  },
];
