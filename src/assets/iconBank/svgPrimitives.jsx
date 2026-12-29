import React from 'react';

/**
 * Paleta oficial "Kindred Play" para ilustraciones SVG vectoriales originales.
 */
export const KP = {
  ink: '#1E3A5F',
  sky: '#88D1F1',
  skyL: '#E0F2FE',
  skyD: '#38BDF8',
  blue: '#60A5FA',
  blueL: '#DBEAFE',
  gold: '#F6C877',
  amber: '#F59E0B',
  sun: '#FDE68A',
  honey: '#FFF6E5',
  green: '#48BB78',
  mint: '#8ED6B1',
  mintL: '#DCFCE7',
  coral: '#EF4444',
  coralL: '#FCA5A5',
  rose: '#F9A8D4',
  roseL: '#FCE7F3',
  lav: '#C4B5FD',
  violet: '#8B5CF6',
  lavL: '#EDE9FE',
  orange: '#FB923C',
  peach: '#FED7AA',
  brown: '#B47A4E',
  brownL: '#E7C8A9',
  slate: '#94A3B8',
  slateL: '#E2E8F0',
  white: '#FFFFFF',
  cream: '#FDFBF7',
  skin1: '#FBD3B3',
  skin2: '#E7B18A',
  skin3: '#C68B59',
};

/**
 * Envoltorio SVG estándar estilo Kindred Play (viewBox 64x64, contorno redondeado #1E3A5F).
 */
export const KpSvg = ({ bg = null, children, className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {bg && <rect x="4" y="4" width="56" height="56" rx="18" fill={bg} />}
    <g
      stroke={KP.ink}
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </g>
  </svg>
);

/** Pequeño destello decorativo de 4 puntas */
export const Sparkle = ({ x, y, r = 4, fill = KP.sun }) => (
  <path
    d={`M${x} ${y - r}L${x + r * 0.35} ${y - r * 0.35}L${x + r} ${y}L${x + r * 0.35} ${y + r * 0.35}L${x} ${y + r}L${x - r * 0.35} ${y + r * 0.35}L${x - r} ${y}L${x - r * 0.35} ${y - r * 0.35}Z`}
    fill={fill}
    stroke={KP.ink}
    strokeWidth="1.6"
  />
);

/** Ojos y sonrisa tierna reutilizable para avatares */
export const CuteFace = ({
  lx = 26,
  rx = 38,
  ey = 33,
  my = 40,
  cheeks = true,
  eyeR = 2.4,
}) => (
  <g stroke="none">
    {cheeks && (
      <>
        <circle cx={lx - 4} cy={ey + 5} r="3" fill={KP.rose} opacity="0.65" />
        <circle cx={rx + 4} cy={ey + 5} r="3" fill={KP.rose} opacity="0.65" />
      </>
    )}
    <circle cx={lx} cy={ey} r={eyeR} fill={KP.ink} />
    <circle cx={rx} cy={ey} r={eyeR} fill={KP.ink} />
    <circle cx={lx - 0.7} cy={ey - 0.7} r={eyeR * 0.35} fill={KP.white} />
    <circle cx={rx - 0.7} cy={ey - 0.7} r={eyeR * 0.35} fill={KP.white} />
    <path
      d={`M${(lx + rx) / 2 - 4} ${my}C${(lx + rx) / 2 - 2} ${my + 3} ${(lx + rx) / 2 + 2} ${my + 3} ${(lx + rx) / 2 + 4} ${my}`}
      stroke={KP.ink}
      strokeWidth="2.4"
      strokeLinecap="round"
      fill="none"
    />
  </g>
);
