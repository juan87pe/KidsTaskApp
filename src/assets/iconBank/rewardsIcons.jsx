import React from 'react';
import { KP, KpSvg, Sparkle } from './svgPrimitives';

export const REWARD_CATEGORIES = [
  { id: 'all', label: 'Todas', emoji: '✨' },
  { id: 'videojuegos', label: 'Videojuegos', emoji: '🎮' },
  { id: 'deportes', label: 'Deportes', emoji: '⚽' },
  { id: 'juegos_mesa', label: 'Juegos de Mesa', emoji: '🎲' },
  { id: 'dinero', label: 'Dinero', emoji: '💵' },
  { id: 'premios', label: 'Premios y Dulces', emoji: '🎁' },
  { id: 'salidas', label: 'Salidas', emoji: '🎬' },
  { id: 'tiempo_especial', label: 'Tiempo Especial', emoji: '⏰' },
  { id: 'casa_especial', label: 'En Casa', emoji: '⛺' },
  { id: 'lectura_premios', label: 'Lectura y Cómics', emoji: '📚' },
  { id: 'comodines', label: 'Comodines', emoji: '🎟️' },
];

export const REWARD_ICONS = [
  // === VIDEOJUEGOS Y PANTALLAS ===
  {
    id: 'svg:mando-1',
    scope: 'reward',
    category: 'videojuegos',
    group: 'mando',
    variant: 1,
    name: 'Mando gamer clásico',
    keywords: 'videojuegos juego mando consola control jugar pantalla',
    fallbackEmoji: '🎮',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M19 24H45C50 24 53 31 52 41C51 47 46 49 42 45L37 40H27L22 45C18 49 13 47 12 41C11 31 14 24 19 24Z" fill={KP.violet} />
        <path d="M22 29V37M18 33H26" stroke={KP.white} strokeWidth="3" />
        <circle cx="42" cy="30" r="2.2" fill={KP.sun} stroke="none" />
        <circle cx="46" cy="34" r="2.2" fill={KP.coralL} stroke="none" />
        <circle cx="38" cy="34" r="2.2" fill={KP.mint} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:mando-2',
    scope: 'reward',
    category: 'videojuegos',
    group: 'mando',
    variant: 2,
    name: 'Consola portátil',
    keywords: 'videojuegos switch consola portatil jugar premio',
    fallbackEmoji: '🕹️',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <rect x="10" y="21" width="11" height="24" rx="5" fill={KP.skyD} />
        <rect x="43" y="21" width="11" height="24" rx="5" fill={KP.coralL} />
        <rect x="19" y="21" width="26" height="24" rx="3" fill={KP.white} />
        <rect x="22" y="24" width="20" height="18" rx="2" fill={KP.ink} stroke="none" />
        <Sparkle x={32} y={33} r={5} fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:mando-3',
    scope: 'reward',
    category: 'videojuegos',
    group: 'mando',
    variant: 3,
    name: 'Joystick arcade',
    keywords: 'joystick arcade videojuegos juego maquina retro',
    fallbackEmoji: '🕹️',
    render: () => (
      <KpSvg bg={KP.honey}>
        <rect x="14" y="34" width="36" height="16" rx="5" fill={KP.sky} />
        <path d="M32 34V22" stroke={KP.ink} strokeWidth="4.2" />
        <circle cx="32" cy="18" r="7" fill={KP.coral} />
        <circle cx="22" cy="42" r="3" fill={KP.sun} />
        <circle cx="42" cy="42" r="3" fill={KP.mint} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:tablet-1',
    scope: 'reward',
    category: 'videojuegos',
    group: 'tablet',
    variant: 1,
    name: 'Tablet / iPad',
    keywords: 'tablet ipad pantalla celular tiempo digital premio',
    fallbackEmoji: '📱',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <rect x="16" y="12" width="32" height="40" rx="6" fill={KP.white} />
        <rect x="20" y="17" width="24" height="27" rx="3" fill={KP.sky} />
        <circle cx="32" cy="48" r="1.8" fill={KP.ink} stroke="none" />
        <Sparkle x={32} y={30} r={5.5} fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:tablet-2',
    scope: 'reward',
    category: 'videojuegos',
    group: 'tablet',
    variant: 2,
    name: 'Móvil con tiempo',
    keywords: 'celular movil telefono pantalla juegos premio',
    fallbackEmoji: '📱',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="21" y="12" width="22" height="40" rx="6" fill={KP.ink} />
        <rect x="24" y="17" width="16" height="27" rx="3" fill={KP.mint} stroke="none" />
        <circle cx="32" cy="48" r="1.8" fill={KP.white} stroke="none" />
        <circle cx="32" cy="30" r="5" fill={KP.white} stroke="none" />
        <path d="M32 27V30L34.5 31.5" stroke={KP.ink} strokeWidth="2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:tv-1',
    scope: 'reward',
    category: 'videojuegos',
    group: 'tv',
    variant: 1,
    name: 'TV y dibujos',
    keywords: 'tv television dibujos animados serie pantalla premio',
    fallbackEmoji: '📺',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M24 14L31 21M40 14L33 21" strokeWidth="2.8" />
        <rect x="12" y="21" width="40" height="28" rx="6" fill={KP.skyD} />
        <rect x="17" y="26" width="24" height="18" rx="3" fill={KP.sun} />
        <circle cx="46" cy="31" r="2.2" fill={KP.white} stroke="none" />
        <circle cx="46" cy="38" r="2.2" fill={KP.white} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:tv-2',
    scope: 'reward',
    category: 'videojuegos',
    group: 'tv',
    variant: 2,
    name: 'Pantalla streaming',
    keywords: 'play video youtube pelicula tv serie pantalla',
    fallbackEmoji: '▶️',
    render: () => (
      <KpSvg bg={KP.honey}>
        <rect x="11" y="17" width="42" height="28" rx="6" fill={KP.coralL} />
        <path d="M27 25L40 31L27 37Z" fill={KP.white} />
        <path d="M24 50H40M32 45V50" strokeWidth="3.2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:pc-1',
    scope: 'reward',
    category: 'videojuegos',
    group: 'pc',
    variant: 1,
    name: 'Auriculares gamer',
    keywords: 'auriculares cascos musica gaming videojuegos pc',
    fallbackEmoji: '🎧',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M16 34V29C16 20 23 14 32 14C41 14 48 20 48 29V34" fill="none" strokeWidth="4" />
        <rect x="11" y="31" width="10" height="17" rx="5" fill={KP.violet} />
        <rect x="43" y="31" width="10" height="17" rx="5" fill={KP.violet} />
        <Sparkle x={32} y={32} r={4.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:pc-2',
    scope: 'reward',
    category: 'videojuegos',
    group: 'pc',
    variant: 2,
    name: 'Laptop / PC',
    keywords: 'computador laptop pc juegos minecraft pantalla',
    fallbackEmoji: '💻',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <rect x="15" y="16" width="34" height="24" rx="4" fill={KP.white} />
        <rect x="19" y="20" width="26" height="16" rx="2" fill={KP.skyD} stroke="none" />
        <path d="M9 40H55L51 47H13L9 40Z" fill={KP.slateL} />
        <Sparkle x={32} y={28} r={4.5} fill={KP.sun} />
      </KpSvg>
    ),
  },

  // === DEPORTES Y AIRE LIBRE ===
  {
    id: 'svg:balon-1',
    scope: 'reward',
    category: 'deportes',
    group: 'balon',
    variant: 1,
    name: 'Balón de fútbol',
    keywords: 'futbol balon pelota deporte cancha gol',
    fallbackEmoji: '⚽',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <circle cx="32" cy="32" r="18" fill={KP.white} />
        <path d="M32 23L39 28L36 37H28L25 28L32 23Z" fill={KP.ink} />
        <path d="M32 14V23M49 26L39 28M43 46L36 37M21 46L28 37M15 26L25 28" strokeWidth="2.2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:balon-2',
    scope: 'reward',
    category: 'deportes',
    group: 'balon',
    variant: 2,
    name: 'Balón de básquet',
    keywords: 'basquet baloncesto pelota deporte canasta',
    fallbackEmoji: '🏀',
    render: () => (
      <KpSvg bg={KP.honey}>
        <circle cx="32" cy="32" r="18" fill={KP.orange} />
        <path d="M14 32H50M32 14V50" strokeWidth="2.4" />
        <path d="M19 19C26 26 26 38 19 45M45 19C38 26 38 38 45 45" fill="none" strokeWidth="2.4" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:balon-3',
    scope: 'reward',
    category: 'deportes',
    group: 'balon',
    variant: 3,
    name: 'Pelota de tenis',
    keywords: 'tenis raqueta pelota deporte cancha aire libre',
    fallbackEmoji: '🎾',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <circle cx="32" cy="32" r="17" fill="#D9F99D" />
        <path d="M19 20C27 24 27 40 19 44M45 20C37 24 37 40 45 44" stroke={KP.white} strokeWidth="3.2" fill="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:bici-1',
    scope: 'reward',
    category: 'deportes',
    group: 'bici',
    variant: 1,
    name: 'Bicicleta paseo',
    keywords: 'bicicleta bici pedalear deporte paseo parque',
    fallbackEmoji: '🚲',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <circle cx="18" cy="40" r="9" fill={KP.white} />
        <circle cx="46" cy="40" r="9" fill={KP.white} />
        <path d="M18 40L29 26H40L46 40M29 26L32 40H18M25 22H32M38 20H44" fill="none" stroke={KP.coral} strokeWidth="3.2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:bici-2',
    scope: 'reward',
    category: 'deportes',
    group: 'bici',
    variant: 2,
    name: 'Patineta / Skate',
    keywords: 'patineta skate patin deporte parque ruedas',
    fallbackEmoji: '🛹',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M12 29L20 35H44L52 29" fill="none" stroke={KP.amber} strokeWidth="6" />
        <path d="M12 29L20 35H44L52 29" fill="none" stroke={KP.ink} strokeWidth="2.4" />
        <circle cx="22" cy="42" r="4" fill={KP.coralL} />
        <circle cx="42" cy="42" r="4" fill={KP.coralL} />
        <Sparkle x={32} y={19} r={4.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:piscina-1',
    scope: 'reward',
    category: 'deportes',
    group: 'piscina',
    variant: 1,
    name: 'Flotador de piscina',
    keywords: 'piscina alberca nadar agua verano natacion',
    fallbackEmoji: '🏊',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <circle cx="32" cy="32" r="17" fill={KP.coralL} />
        <circle cx="32" cy="32" r="7" fill={KP.skyL} />
        <path d="M32 15V25M32 39V49M15 32H25M39 32H49" stroke={KP.white} strokeWidth="4" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:piscina-2',
    scope: 'reward',
    category: 'deportes',
    group: 'piscina',
    variant: 2,
    name: 'Gafas de natación',
    keywords: 'natacion nadar piscina agua gafas deporte',
    fallbackEmoji: '🥽',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <path d="M10 32H15M49 32H54" strokeWidth="3.2" />
        <rect x="13" y="23" width="17" height="17" rx="7" fill={KP.skyD} />
        <rect x="34" y="23" width="17" height="17" rx="7" fill={KP.skyD} />
        <path d="M30 31H34" strokeWidth="3.5" />
        <path d="M18 28L22 28M39 28L43 28" stroke={KP.white} strokeWidth="2.4" />
      </KpSvg>
    ),
  },

  // === JUEGOS DE MESA Y CREATIVIDAD ===
  {
    id: 'svg:dado-1',
    scope: 'reward',
    category: 'juegos_mesa',
    group: 'dado',
    variant: 1,
    name: 'Dado clásico',
    keywords: 'juego de mesa dado tablero familia jugar premio',
    fallbackEmoji: '🎲',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <rect x="14" y="14" width="36" height="36" rx="9" fill={KP.white} />
        <circle cx="24" cy="24" r="3" fill={KP.coral} stroke="none" />
        <circle cx="40" cy="24" r="3" fill={KP.ink} stroke="none" />
        <circle cx="32" cy="32" r="3" fill={KP.ink} stroke="none" />
        <circle cx="24" cy="40" r="3" fill={KP.ink} stroke="none" />
        <circle cx="40" cy="40" r="3" fill={KP.coral} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:dado-2',
    scope: 'reward',
    category: 'juegos_mesa',
    group: 'dado',
    variant: 2,
    name: 'Tablero y ficha',
    keywords: 'tablero ajedrez juego mesa familia estrategia',
    fallbackEmoji: '♟️',
    render: () => (
      <KpSvg bg={KP.honey}>
        <rect x="13" y="13" width="38" height="38" rx="6" fill={KP.white} />
        <rect x="13" y="13" width="19" height="19" fill={KP.sky} stroke="none" />
        <rect x="32" y="32" width="19" height="19" fill={KP.sky} stroke="none" />
        <rect x="13" y="13" width="38" height="38" rx="6" fill="none" />
        <circle cx="32" cy="25" r="5" fill={KP.amber} />
        <path d="M24 44L27 31H37L40 44H24Z" fill={KP.amber} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:dado-3',
    scope: 'reward',
    category: 'juegos_mesa',
    group: 'dado',
    variant: 3,
    name: 'Doble dados',
    keywords: 'dados juegos mesa suerte familia jugar',
    fallbackEmoji: '🎲',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="12" y="21" width="24" height="24" rx="6" transform="rotate(-12 12 21)" fill={KP.coralL} />
        <rect x="29" y="22" width="24" height="24" rx="6" transform="rotate(10 29 22)" fill={KP.sun} />
        <circle cx="24" cy="31" r="2.2" fill={KP.white} stroke="none" />
        <circle cx="37" cy="31" r="2.2" fill={KP.ink} stroke="none" />
        <circle cx="43" cy="38" r="2.2" fill={KP.ink} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:lego-1',
    scope: 'reward',
    category: 'juegos_mesa',
    group: 'lego',
    variant: 1,
    name: 'Bloque Lego rojo',
    keywords: 'lego bloques construir juguete creatividad premio',
    fallbackEmoji: '🧱',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <rect x="19" y="17" width="9" height="7" rx="2" fill={KP.coral} />
        <rect x="36" y="17" width="9" height="7" rx="2" fill={KP.coral} />
        <rect x="13" y="23" width="38" height="25" rx="4" fill={KP.coralL} />
        <path d="M19 30H45" stroke={KP.white} strokeWidth="2.5" opacity="0.7" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:lego-2',
    scope: 'reward',
    category: 'juegos_mesa',
    group: 'lego',
    variant: 2,
    name: 'Torre de bloques',
    keywords: 'bloques torre construir lego jugar mesa',
    fallbackEmoji: '🏗️',
    render: () => (
      <KpSvg bg={KP.honey}>
        <rect x="14" y="36" width="36" height="14" rx="3" fill={KP.skyD} />
        <rect x="20" y="22" width="24" height="14" rx="3" fill={KP.amber} />
        <rect x="26" y="12" width="12" height="10" rx="3" fill={KP.green} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:puzzle-1',
    scope: 'reward',
    category: 'juegos_mesa',
    group: 'puzzle',
    variant: 1,
    name: 'Pieza de puzzle',
    keywords: 'puzzle rompecabezas juego mesa pensar familia',
    fallbackEmoji: '🧩',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M20 20H28C28 14 36 14 36 20H44V28C50 28 50 36 44 36V44H20V36C14 36 14 28 20 28V20Z" fill={KP.green} />
        <Sparkle x={32} y={32} r={4.5} fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:puzzle-2',
    scope: 'reward',
    category: 'juegos_mesa',
    group: 'puzzle',
    variant: 2,
    name: 'Cartas / UNO',
    keywords: 'cartas naipes uno juego de mesa familia jugar',
    fallbackEmoji: '🃏',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <rect x="15" y="17" width="24" height="32" rx="4" transform="rotate(-10 15 17)" fill={KP.sky} />
        <rect x="25" y="14" width="24" height="32" rx="4" transform="rotate(8 25 14)" fill={KP.coralL} />
        <Sparkle x={35} y={31} r={5} fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:manualidad-1',
    scope: 'reward',
    category: 'juegos_mesa',
    group: 'manualidad',
    variant: 1,
    name: 'Kit de pintura',
    keywords: 'manualidad pintar acuarela arte creatividad premio',
    fallbackEmoji: '🎨',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <rect x="12" y="21" width="40" height="25" rx="6" fill={KP.white} />
        <circle cx="22" cy="33" r="5" fill={KP.coral} strokeWidth="2" />
        <circle cx="32" cy="33" r="5" fill={KP.amber} strokeWidth="2" />
        <circle cx="42" cy="33" r="5" fill={KP.skyD} strokeWidth="2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:manualidad-2',
    scope: 'reward',
    category: 'juegos_mesa',
    group: 'manualidad',
    variant: 2,
    name: 'Origami / Avión',
    keywords: 'origami avion papel manualidad jugar crear',
    fallbackEmoji: '✈️',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M11 31L52 14L40 49L28 36L11 31Z" fill={KP.white} />
        <path d="M28 36L52 14L33 43L28 36Z" fill={KP.sky} />
      </KpSvg>
    ),
  },

  // === DINERO Y AHORRO ===
  {
    id: 'svg:moneda-1',
    scope: 'reward',
    category: 'dinero',
    group: 'moneda',
    variant: 1,
    name: 'Moneda dorada',
    keywords: 'dinero moneda oro paga ahorro mesada premio',
    fallbackEmoji: '🪙',
    render: () => (
      <KpSvg bg={KP.honey}>
        <circle cx="32" cy="32" r="17" fill={KP.amber} />
        <circle cx="32" cy="32" r="11" fill={KP.sun} strokeWidth="2" />
        <path d="M32 24V40M36 27C36 25 28 25 28 28.5C28 32 36 31.5 36 35.5C36 39 28 39 28 36" fill="none" strokeWidth="2.6" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:moneda-2',
    scope: 'reward',
    category: 'dinero',
    group: 'moneda',
    variant: 2,
    name: 'Alcancía cerdito',
    keywords: 'alcancia ahorro cerdito dinero monedas paga',
    fallbackEmoji: '🐷',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <circle cx="32" cy="14" r="4" fill={KP.amber} />
        <ellipse cx="32" cy="35" rx="18" ry="14" fill={KP.rose} />
        <ellipse cx="48" cy="35" rx="4" ry="5" fill={KP.coralL} />
        <path d="M24 23H40" strokeWidth="3.2" />
        <rect x="20" y="45" width="6" height="7" rx="2" fill={KP.rose} />
        <rect x="38" y="45" width="6" height="7" rx="2" fill={KP.rose} />
        <circle cx="40" cy="31" r="1.8" fill={KP.ink} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:moneda-3',
    scope: 'reward',
    category: 'dinero',
    group: 'moneda',
    variant: 3,
    name: 'Pila de monedas',
    keywords: 'monedas dinero ahorro premio paga propina',
    fallbackEmoji: '💰',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <ellipse cx="26" cy="43" rx="11" ry="5" fill={KP.gold} />
        <ellipse cx="26" cy="37" rx="11" ry="5" fill={KP.amber} />
        <ellipse cx="26" cy="31" rx="11" ry="5" fill={KP.sun} />
        <ellipse cx="41" cy="45" rx="10" ry="4.5" fill={KP.gold} />
        <ellipse cx="41" cy="39" rx="10" ry="4.5" fill={KP.sun} />
        <Sparkle x={44} y={20} r={4.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:billete-1',
    scope: 'reward',
    category: 'dinero',
    group: 'billete',
    variant: 1,
    name: 'Billete / Paga',
    keywords: 'dinero billete mesada paga efectivo ahorro',
    fallbackEmoji: '💵',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="11" y="20" width="42" height="24" rx="5" fill={KP.green} />
        <rect x="16" y="24" width="32" height="16" rx="3" fill={KP.mint} stroke="none" />
        <circle cx="32" cy="32" r="6" fill={KP.white} />
        <path d="M32 28V36" stroke={KP.green} strokeWidth="2.4" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:billete-2',
    scope: 'reward',
    category: 'dinero',
    group: 'billete',
    variant: 2,
    name: 'Billetera infantil',
    keywords: 'billetera cartera dinero paga ahorro premio',
    fallbackEmoji: '👛',
    render: () => (
      <KpSvg bg={KP.honey}>
        <rect x="12" y="19" width="40" height="28" rx="7" fill={KP.brownL} />
        <rect x="35" y="28" width="18" height="10" rx="4" fill={KP.gold} />
        <circle cx="42" cy="33" r="2" fill={KP.ink} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cupon-1',
    scope: 'reward',
    category: 'dinero',
    group: 'cupon',
    variant: 1,
    name: 'Cupón dorado',
    keywords: 'cupon vale ticket premio especial bono',
    fallbackEmoji: '🎟️',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M11 22H53V29C49 29 49 35 53 35V42H11V35C15 35 15 29 11 29V22Z" fill={KP.sun} />
        <path d="M23 22V42" strokeDasharray="3 3" strokeWidth="2.2" />
        <Sparkle x={38} y={32} r={5} fill={KP.coralL} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cupon-2',
    scope: 'reward',
    category: 'dinero',
    group: 'cupon',
    variant: 2,
    name: 'Vale estrella',
    keywords: 'vale ticket cupon premio sorpresa',
    fallbackEmoji: '🎫',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <rect x="10" y="21" width="44" height="22" rx="5" transform="rotate(-6 10 21)" fill={KP.violet} />
        <path d="M21 20L23 41" stroke={KP.white} strokeDasharray="3 3" strokeWidth="2.2" />
        <Sparkle x={38} y={30} r={5.5} fill={KP.sun} />
      </KpSvg>
    ),
  },

  // === PREMIOS Y DULCES ===
  {
    id: 'svg:regalo-1',
    scope: 'reward',
    category: 'premios',
    group: 'regalo',
    variant: 1,
    name: 'Regalo clásico',
    keywords: 'regalo sorpresa premio caja moño juguete',
    fallbackEmoji: '🎁',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <rect x="15" y="26" width="34" height="24" rx="4" fill={KP.coralL} />
        <rect x="12" y="19" width="40" height="9" rx="3" fill={KP.coral} />
        <rect x="29" y="19" width="6" height="31" fill={KP.sun} strokeWidth="2.2" />
        <path d="M32 19C26 11 19 14 23 19M32 19C38 11 45 14 41 19" fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:regalo-2',
    scope: 'reward',
    category: 'premios',
    group: 'regalo',
    variant: 2,
    name: 'Regalo azul cielo',
    keywords: 'regalo caja azul sorpresa premio fiesta',
    fallbackEmoji: '🎁',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <rect x="17" y="25" width="30" height="25" rx="5" fill={KP.skyD} />
        <rect x="14" y="18" width="36" height="9" rx="3.5" fill={KP.gold} />
        <rect x="29" y="18" width="6" height="32" fill={KP.white} strokeWidth="2" />
        <Sparkle x={49} y={14} r={4} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:regalo-3',
    scope: 'reward',
    category: 'premios',
    group: 'regalo',
    variant: 3,
    name: 'Sorpresa confeti',
    keywords: 'sorpresa confeti fiesta premio celebracion',
    fallbackEmoji: '🎉',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M16 49L26 23L41 38L16 49Z" fill={KP.amber} />
        <circle cx="42" cy="18" r="3" fill={KP.coral} stroke="none" />
        <circle cx="49" cy="27" r="2.8" fill={KP.skyD} stroke="none" />
        <circle cx="34" cy="14" r="2.5" fill={KP.green} stroke="none" />
        <Sparkle x={48} y={15} r={4.5} fill={KP.violet} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:helado-1',
    scope: 'reward',
    category: 'premios',
    group: 'helado',
    variant: 1,
    name: 'Helado en cono',
    keywords: 'helado postre dulce premio verano cono',
    fallbackEmoji: '🍦',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M23 32H41L32 52L23 32Z" fill={KP.gold} />
        <circle cx="26" cy="26" r="8" fill={KP.rose} />
        <circle cx="38" cy="26" r="8" fill={KP.sky} />
        <circle cx="32" cy="18" r="8" fill={KP.white} />
        <circle cx="32" cy="12" r="3" fill={KP.coral} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:helado-2',
    scope: 'reward',
    category: 'premios',
    group: 'helado',
    variant: 2,
    name: 'Paleta de frutas',
    keywords: 'paleta helado dulce frio premio verano',
    fallbackEmoji: '🍧',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <rect x="29" y="39" width="6" height="13" rx="3" fill={KP.brownL} />
        <rect x="21" y="13" width="22" height="29" rx="11" fill={KP.coralL} />
        <path d="M27 20V33" stroke={KP.white} strokeWidth="3" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:helado-3',
    scope: 'reward',
    category: 'premios',
    group: 'helado',
    variant: 3,
    name: 'Cupcake / Pastel',
    keywords: 'cupcake pastel dulce postre fiesta premio',
    fallbackEmoji: '🧁',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M20 33H44L40 50H24L20 33Z" fill={KP.sky} />
        <path d="M17 33C17 24 23 19 32 19C41 19 47 24 47 33H17Z" fill={KP.rose} />
        <circle cx="32" cy="15" r="4" fill={KP.coral} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:pizza-1',
    scope: 'reward',
    category: 'premios',
    group: 'pizza',
    variant: 1,
    name: 'Porción de pizza',
    keywords: 'pizza cena comida premio rica fiesta',
    fallbackEmoji: '🍕',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M15 20Q32 11 49 20L32 51L15 20Z" fill={KP.sun} />
        <path d="M15 20Q32 11 49 20" fill="none" stroke={KP.orange} strokeWidth="6" />
        <circle cx="28" cy="27" r="3" fill={KP.coral} stroke="none" />
        <circle cx="36" cy="30" r="3" fill={KP.coral} stroke="none" />
        <circle cx="31" cy="38" r="2.8" fill={KP.coral} stroke="none" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:pizza-2',
    scope: 'reward',
    category: 'premios',
    group: 'pizza',
    variant: 2,
    name: 'Hamburguesa feliz',
    keywords: 'hamburguesa cena comida premio salida rica',
    fallbackEmoji: '🍔',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M15 30C15 20 22 16 32 16C42 16 49 20 49 30H15Z" fill={KP.gold} />
        <rect x="13" y="30" width="38" height="5" rx="2.5" fill={KP.green} />
        <rect x="14" y="35" width="36" height="6" rx="3" fill={KP.brown} />
        <rect x="15" y="41" width="34" height="7" rx="3.5" fill={KP.gold} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:trofeo-1',
    scope: 'reward',
    category: 'premios',
    group: 'trofeo',
    variant: 1,
    name: 'Trofeo campeón',
    keywords: 'trofeo copa campeon ganador premio logro',
    fallbackEmoji: '🏆',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M20 17H44V26C44 33 39 38 32 38C25 38 20 33 20 26V17Z" fill={KP.amber} />
        <path d="M20 21H14C14 27 17 30 21 30M44 21H50C50 27 47 30 43 30" fill="none" strokeWidth="3" />
        <path d="M32 38V45M23 45H41V50H23V45Z" fill={KP.gold} />
        <Sparkle x={32} y={26} r={4} fill={KP.white} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:trofeo-2',
    scope: 'reward',
    category: 'premios',
    group: 'trofeo',
    variant: 2,
    name: 'Medalla dorada',
    keywords: 'medalla premio oro logro ganador estrella',
    fallbackEmoji: '🏅',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M21 12L29 27H35L43 12H36L32 20L28 12H21Z" fill={KP.coralL} />
        <circle cx="32" cy="37" r="13" fill={KP.amber} />
        <Sparkle x={32} y={37} r={5.5} fill={KP.sun} />
      </KpSvg>
    ),
  },

  // === SALIDAS Y EXPERIENCIAS ===
  {
    id: 'svg:cine-1',
    scope: 'reward',
    category: 'salidas',
    group: 'cine',
    variant: 1,
    name: 'Palomitas de cine',
    keywords: 'cine palomitas pelicula salida familia noche',
    fallbackEmoji: '🍿',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <circle cx="24" cy="21" r="5" fill={KP.white} />
        <circle cx="32" cy="18" r="5.5" fill={KP.sun} />
        <circle cx="40" cy="21" r="5" fill={KP.white} />
        <path d="M18 25H46L41 51H23L18 25Z" fill={KP.coralL} />
        <path d="M27 25L29 51M37 25L35 51" stroke={KP.white} strokeWidth="3.5" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cine-2',
    scope: 'reward',
    category: 'salidas',
    group: 'cine',
    variant: 2,
    name: 'Claqueta de película',
    keywords: 'cine pelicula salida claqueta teatro',
    fallbackEmoji: '🎬',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <rect x="13" y="25" width="38" height="25" rx="4" fill={KP.ink} />
        <path d="M13 25L47 13L50 21L16 33Z" fill={KP.white} />
        <path d="M21 22L25 29M32 18L36 25M42 15L46 21" stroke={KP.coralL} strokeWidth="4" />
        <path d="M28 33L39 38L28 43Z" fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:parque-1',
    scope: 'reward',
    category: 'salidas',
    group: 'parque',
    variant: 1,
    name: 'Rueda / Feria',
    keywords: 'feria parque atracciones salida paseo diversion',
    fallbackEmoji: '🎡',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <circle cx="32" cy="29" r="15" fill="none" stroke={KP.coralL} strokeWidth="4" />
        <path d="M22 49L32 29L42 49" fill="none" strokeWidth="3.2" />
        <circle cx="32" cy="14" r="3.5" fill={KP.amber} />
        <circle cx="47" cy="29" r="3.5" fill={KP.skyD} />
        <circle cx="17" cy="29" r="3.5" fill={KP.green} />
        <circle cx="32" cy="29" r="3.5" fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:parque-2',
    scope: 'reward',
    category: 'salidas',
    group: 'parque',
    variant: 2,
    name: 'Carpa de circo',
    keywords: 'circo parque paseo salida diversion evento',
    fallbackEmoji: '🎪',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M32 13L13 29H51L32 13Z" fill={KP.coralL} />
        <path d="M16 29H48V49H16V29Z" fill={KP.white} />
        <path d="M26 49V37C26 33 38 33 38 37V49" fill={KP.amber} />
        <path d="M32 13V9" strokeWidth="2.8" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:playa-1',
    scope: 'reward',
    category: 'salidas',
    group: 'playa',
    variant: 1,
    name: 'Sombrilla y playa',
    keywords: 'playa mar verano vacaciones salida arena',
    fallbackEmoji: '🏖️',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M32 25L32 45" stroke={KP.brown} strokeWidth="3.2" />
        <path d="M13 28C13 18 22 13 32 13C42 13 51 18 51 28H13Z" fill={KP.coralL} />
        <path d="M11 45Q32 39 53 45V51H11V45Z" fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:playa-2',
    scope: 'reward',
    category: 'salidas',
    group: 'playa',
    variant: 2,
    name: 'Tienda de camping',
    keywords: 'camping acampar bosque naturaleza salida excursion',
    fallbackEmoji: '⛺',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M32 16L11 47H53L32 16Z" fill={KP.orange} />
        <path d="M32 31L24 47H40L32 31Z" fill={KP.ink} />
        <Sparkle x={47} y={18} r={4} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:zoo-1',
    scope: 'reward',
    category: 'salidas',
    group: 'zoo',
    variant: 1,
    name: 'Paseo al parque',
    keywords: 'parque arbol naturaleza salida caminar picnic',
    fallbackEmoji: '🌳',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <rect x="28" y="34" width="8" height="16" rx="3" fill={KP.brown} />
        <circle cx="24" cy="28" r="9" fill={KP.green} />
        <circle cx="40" cy="28" r="9" fill={KP.green} />
        <circle cx="32" cy="19" r="10" fill={KP.mint} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:zoo-2',
    scope: 'reward',
    category: 'salidas',
    group: 'zoo',
    variant: 2,
    name: 'Bolos / Bowling',
    keywords: 'bolos bowling salida amigos juego diversion',
    fallbackEmoji: '🎳',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <path d="M32 13C28 13 27 17 28 21C25 26 24 34 25 46H39C40 34 39 26 36 21C37 17 36 13 32 13Z" fill={KP.white} />
        <path d="M27 25H37" stroke={KP.coral} strokeWidth="3.2" />
        <circle cx="44" cy="40" r="10" fill={KP.skyD} />
        <circle cx="42" cy="36" r="1.4" fill={KP.white} stroke="none" />
        <circle cx="46" cy="36" r="1.4" fill={KP.white} stroke="none" />
      </KpSvg>
    ),
  },

  // === TIEMPO ESPECIAL (Categoría sugerida) ===
  {
    id: 'svg:tarde-noche-1',
    scope: 'reward',
    category: 'tiempo_especial',
    group: 'dormir-tarde',
    variant: 1,
    name: 'Quedarse despierto',
    keywords: 'dormir tarde noche luna tiempo especial premio',
    fallbackEmoji: '🌙',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M38 14C27 15 20 24 22 35C23 44 31 50 40 48C33 45 29 38 30 30C31 23 34 17 38 14Z" fill={KP.sun} />
        <circle cx="44" cy="40" r="9" fill={KP.white} />
        <path d="M44 35V40L48 42" fill="none" strokeWidth="2.2" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:tarde-noche-2',
    scope: 'reward',
    category: 'tiempo_especial',
    group: 'dormir-tarde',
    variant: 2,
    name: 'Noche de pijamas',
    keywords: 'pijamada amigos dormir fiesta noche premio',
    fallbackEmoji: '🛏️',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <rect x="13" y="29" width="38" height="17" rx="5" fill={KP.violet} />
        <rect x="17" y="23" width="12" height="8" rx="4" fill={KP.white} />
        <rect x="35" y="23" width="12" height="8" rx="4" fill={KP.white} />
        <Sparkle x={32} y={14} r={5} fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:elegir-1',
    scope: 'reward',
    category: 'tiempo_especial',
    group: 'elegir',
    variant: 1,
    name: 'Tú eliges hoy',
    keywords: 'elegir decidir cena plan actividad premio especial',
    fallbackEmoji: '👑',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M13 44L17 20L27 30L32 16L37 30L47 20L51 44H13Z" fill={KP.amber} />
        <circle cx="17" cy="20" r="3" fill={KP.sun} />
        <circle cx="32" cy="16" r="3.5" fill={KP.coralL} />
        <circle cx="47" cy="20" r="3" fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:elegir-2',
    scope: 'reward',
    category: 'tiempo_especial',
    group: 'elegir',
    variant: 2,
    name: 'Tiempo con papás',
    keywords: 'tiempo papas familia jugar juntos abrazo premio',
    fallbackEmoji: '👨‍👩‍👧',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M32 48L15 33C9 27 12 16 21 16C26 16 30 19 32 23C34 19 38 16 43 16C52 16 55 27 49 33L32 48Z" fill={KP.rose} />
        <Sparkle x={32} y={31} r={6} fill={KP.sun} />
      </KpSvg>
    ),
  },

  // === EXPERIENCIAS EN CASA ===
  {
    id: 'svg:fortaleza-1',
    scope: 'reward',
    category: 'casa_especial',
    group: 'fortaleza',
    variant: 1,
    name: 'Fortaleza de sábanas',
    keywords: 'fortaleza sabanas cabaña casa jugar premio',
    fallbackEmoji: '⛺',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <path d="M32 14L10 47H54L32 14Z" fill={KP.sky} />
        <path d="M32 14L20 47H44L32 14Z" fill={KP.roseL} />
        <path d="M32 30L25 47H39L32 30Z" fill={KP.ink} />
        <Sparkle x={49} y={18} r={4} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:fortaleza-2',
    scope: 'reward',
    category: 'casa_especial',
    group: 'fortaleza',
    variant: 2,
    name: 'Castillo de almohadas',
    keywords: 'castillo almohadas fortaleza casa juego premio',
    fallbackEmoji: '🏰',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <rect x="13" y="24" width="12" height="26" rx="3" fill={KP.violet} />
        <rect x="39" y="24" width="12" height="26" rx="3" fill={KP.violet} />
        <rect x="22" y="28" width="20" height="22" rx="3" fill={KP.gold} />
        <path d="M27 50V40C27 36 37 36 37 40V50" fill={KP.ink} />
        <path d="M13 24L19 14L25 24M39 24L45 14L51 24" fill={KP.coralL} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cine-casa-1',
    scope: 'reward',
    category: 'casa_especial',
    group: 'cine-casa',
    variant: 1,
    name: 'Cine en casa',
    keywords: 'cine casa pelicula manta sofa familia premio',
    fallbackEmoji: '🍿',
    render: () => (
      <KpSvg bg={KP.honey}>
        <rect x="13" y="16" width="38" height="22" rx="5" fill={KP.skyD} />
        <path d="M27 22L38 27L27 32Z" fill={KP.white} />
        <rect x="14" y="42" width="36" height="9" rx="4" fill={KP.coralL} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:cine-casa-2',
    scope: 'reward',
    category: 'casa_especial',
    group: 'cine-casa',
    variant: 2,
    name: 'Pijamada feliz',
    keywords: 'pijamada amigos dormir casa fiesta premio',
    fallbackEmoji: '🛏️',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <circle cx="24" cy="24" r="7" fill={KP.sun} />
        <circle cx="40" cy="24" r="7" fill={KP.rose} />
        <rect x="13" y="31" width="38" height="17" rx="7" fill={KP.violet} />
        <Sparkle x={32} y={14} r={4.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:musica-auto-1',
    scope: 'reward',
    category: 'casa_especial',
    group: 'musica-auto',
    variant: 1,
    name: 'Elegir música del auto',
    keywords: 'musica auto carro coche dj playlist elegir premio',
    fallbackEmoji: '🎶',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M12 36L17 24H47L52 36V45H12V36Z" fill={KP.skyD} />
        <circle cx="20" cy="45" r="5" fill={KP.ink} />
        <circle cx="44" cy="45" r="5" fill={KP.ink} />
        <circle cx="47" cy="17" r="4" fill={KP.amber} />
        <path d="M51 17V10" stroke={KP.amber} strokeWidth="2.8" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:musica-auto-2',
    scope: 'reward',
    category: 'casa_especial',
    group: 'musica-auto',
    variant: 2,
    name: 'Micrófono karaoke',
    keywords: 'karaoke cantar musica fiesta casa premio',
    fallbackEmoji: '🎤',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <circle cx="38" cy="24" r="10" fill={KP.violet} />
        <path d="M31 31L18 44L22 48L35 35" fill={KP.slate} />
        <Sparkle x={19} y={20} r={4.5} />
        <Sparkle x={49} y={40} r={4} />
      </KpSvg>
    ),
  },

  // === LECTURA Y CÓMICS ===
  {
    id: 'svg:comic-1',
    scope: 'reward',
    category: 'lectura_premios',
    group: 'comic',
    variant: 1,
    name: 'Cómic nuevo',
    keywords: 'comic revista historieta libro superheroe premio',
    fallbackEmoji: '🦸',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M14 21L21 15L29 20L36 12L42 20L51 18L47 28L53 35L44 39L45 49L34 45L26 52L22 42L12 43L17 33L14 21Z" fill={KP.sun} />
        <path d="M23 35L28 24H36L41 35" fill="none" stroke={KP.coral} strokeWidth="3.2" />
        <Sparkle x={32} y={33} r={4.5} fill={KP.white} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:comic-2',
    scope: 'reward',
    category: 'lectura_premios',
    group: 'comic',
    variant: 2,
    name: 'Revista ilustrada',
    keywords: 'revista comic lectura cuento regalo premio',
    fallbackEmoji: '📰',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <rect x="16" y="13" width="32" height="38" rx="4" fill={KP.white} />
        <rect x="20" y="17" width="24" height="12" rx="2.5" fill={KP.coralL} />
        <path d="M20 35H44M20 42H36" stroke={KP.skyD} strokeWidth="2.8" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:libro-premio-1',
    scope: 'reward',
    category: 'lectura_premios',
    group: 'libro-premio',
    variant: 1,
    name: 'Elegir libro nuevo',
    keywords: 'libro saga leer libreria nuevo premio',
    fallbackEmoji: '📘',
    render: () => (
      <KpSvg bg={KP.blueL}>
        <rect x="17" y="12" width="30" height="40" rx="5" fill={KP.skyD} />
        <rect x="17" y="12" width="7" height="40" rx="2.5" fill={KP.ink} opacity="0.25" stroke="none" />
        <Sparkle x={36} y={29} r={7} fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:libro-premio-2',
    scope: 'reward',
    category: 'lectura_premios',
    group: 'libro-premio',
    variant: 2,
    name: 'Marcapáginas estrella',
    keywords: 'marcapaginas lectura libro cuento premio',
    fallbackEmoji: '🔖',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M22 12H42V50L32 41L22 50V12Z" fill={KP.amber} />
        <Sparkle x={32} y={27} r={6} fill={KP.white} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:libreria-1',
    scope: 'reward',
    category: 'lectura_premios',
    group: 'libreria',
    variant: 1,
    name: 'Bolsa de librería',
    keywords: 'libreria tienda comprar libro comic salida premio',
    fallbackEmoji: '🛍️',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <path d="M24 23V17C24 12 40 12 40 17V23" fill="none" strokeWidth="3.2" />
        <path d="M16 23H48L45 50H19L16 23Z" fill={KP.rose} />
        <Sparkle x={32} y={36} r={5.5} fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:libreria-2',
    scope: 'reward',
    category: 'lectura_premios',
    group: 'libreria',
    variant: 2,
    name: 'Cuento de aventura',
    keywords: 'cuento aventura lectura historia libro premio',
    fallbackEmoji: '📗',
    render: () => (
      <KpSvg bg={KP.honey}>
        <rect x="16" y="13" width="32" height="38" rx="5" fill={KP.green} />
        <circle cx="32" cy="30" r="8" fill={KP.sun} />
        <path d="M29 30L32 25L35 30L32 35Z" fill={KP.coralL} />
      </KpSvg>
    ),
  },

  // === COMODINES ===
  {
    id: 'svg:pase-libre-1',
    scope: 'reward',
    category: 'comodines',
    group: 'pase-libre',
    variant: 1,
    name: 'Pase libre / Sin tarea',
    keywords: 'pase libre comodin sin tarea descansar premio',
    fallbackEmoji: '🎟️',
    render: () => (
      <KpSvg bg={KP.mintL}>
        <path d="M10 21H54V28C49 28 49 36 54 36V43H10V36C15 36 15 28 10 28V21Z" fill={KP.green} />
        <path d="M24 32L29 37L40 26" fill="none" stroke={KP.white} strokeWidth="4" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:pase-libre-2',
    scope: 'reward',
    category: 'comodines',
    group: 'pase-libre',
    variant: 2,
    name: 'Escudo comodín',
    keywords: 'comodin escudo libre salto tarea premio',
    fallbackEmoji: '🛡️',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M32 12L49 18V32C49 42 41 48 32 52C23 48 15 42 15 32V18L32 12Z" fill={KP.skyD} />
        <Sparkle x={32} y={31} r={7} fill={KP.sun} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:asiento-1',
    scope: 'reward',
    category: 'comodines',
    group: 'asiento',
    variant: 1,
    name: 'Elegir asiento / turno',
    keywords: 'asiento elegir turno auto mesa primero comodin',
    fallbackEmoji: '💺',
    render: () => (
      <KpSvg bg={KP.honey}>
        <path d="M19 16H35V34H46V43H19V16Z" fill={KP.amber} />
        <path d="M24 43V50M41 43V50" strokeWidth="3.2" />
        <Sparkle x={46} y={19} r={4.5} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:asiento-2',
    scope: 'reward',
    category: 'comodines',
    group: 'asiento',
    variant: 2,
    name: 'Número 1 primero',
    keywords: 'primero turno elegir comodin numero 1 premio',
    fallbackEmoji: '🥇',
    render: () => (
      <KpSvg bg={KP.lavL}>
        <circle cx="32" cy="32" r="18" fill={KP.amber} />
        <path d="M28 24L33 20V42M27 42H39" fill="none" stroke={KP.white} strokeWidth="4" />
      </KpSvg>
    ),
  },
  {
    id: 'svg:comodin-1',
    scope: 'reward',
    category: 'comodines',
    group: 'comodin',
    variant: 1,
    name: 'Comodín estrella',
    keywords: 'comodin joker estrella deseo especial premio',
    fallbackEmoji: '🌟',
    render: () => (
      <KpSvg bg={KP.roseL}>
        <rect x="16" y="12" width="32" height="40" rx="6" fill={KP.white} />
        <path d="M32 20L36 28L44 29L38 35L39.5 43L32 39L24.5 43L26 35L20 29L28 28L32 20Z" fill={KP.violet} />
      </KpSvg>
    ),
  },
  {
    id: 'svg:comodin-2',
    scope: 'reward',
    category: 'comodines',
    group: 'comodin',
    variant: 2,
    name: 'Varita mágica',
    keywords: 'varita magia deseo comodin especial premio',
    fallbackEmoji: '🪄',
    render: () => (
      <KpSvg bg={KP.skyL}>
        <path d="M16 49L40 25" stroke={KP.ink} strokeWidth="5.5" />
        <Sparkle x={43} y={22} r={9} fill={KP.sun} />
        <circle cx="24" cy="18" r="2.5" fill={KP.rose} stroke="none" />
        <circle cx="49" cy="36" r="2.5" fill={KP.mint} stroke="none" />
      </KpSvg>
    ),
  },
];
