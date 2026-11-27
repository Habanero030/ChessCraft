/* Simple, original Staunton-inspired piece artwork. Drawn as inline SVG so the
   pieces stay crisp at any board size and can be recoloured for each side. */

const BASE = '<path d="M28 78 Q28 74 32 74 H68 Q72 74 72 78 V84 Q72 88 68 88 H32 Q28 88 28 84 Z"/>';

const SHAPES = {
  p: `
    <circle cx="50" cy="24" r="13"/>
    <path d="M50 37 C40 43 39 53 43 62 L36 76 H64 L57 62 C61 53 60 43 50 37 Z"/>
    ${BASE}`,
  r: `
    <path d="M24 18 H38 V28 H44 V18 H56 V28 H62 V18 H76 V38 L69 47 V74 H31 V47 L24 38 Z"/>
    ${BASE}`,
  n: `
    <path d="M31 82 L73 82 L73 73 L62 69 C71 59 77 45 73 31 L63 12 L55 22 L44 16 L45 31 C37 38 32 48 31 59 L20 65 L29 71 L24 77 Z"/>
    <circle class="piece-detail" cx="59" cy="36" r="3"/>`,
  b: `
    <path d="M50 11 C39 21 34 35 38 48 L31 70 H69 L62 48 C66 35 61 21 50 11 Z"/>
    <circle class="piece-detail" cx="50" cy="30" r="3"/>
    ${BASE}`,
  q: `
    <circle cx="20" cy="26" r="6"/><circle cx="50" cy="16" r="6"/><circle cx="80" cy="26" r="6"/>
    <path d="M20 32 L30 54 H70 L80 32 L65 44 L50 22 L35 44 Z"/>
    <path d="M32 56 H68 L72 74 H28 Z"/>
    ${BASE}`,
  k: `
    <path d="M46 8 H54 V18 H63 V26 H54 V32 H46 V26 H37 V18 H46 Z"/>
    <path d="M50 32 C40 38 34 48 37 60 L30 74 H70 L63 60 C66 48 60 38 50 32 Z"/>
    ${BASE}`,
};

export function pieceSVG(color, type) {
  const shapes = SHAPES[type] || SHAPES.p;
  const side = color === 'w' ? 'white' : 'black';
  return `<span class="piece ${side}" aria-hidden="true">
    <svg class="piece-svg" viewBox="0 0 100 100" focusable="false" aria-hidden="true">
      <g transform="translate(50 50) scale(1.22 1.16) translate(-50 -50)">${shapes}</g>
    </svg>
  </span>`;
}
