import React from 'react';

// Deterministically derive a color for a department name so the same
// department always renders with the same tag color (a small filing-tab
// motif rather than a decorative random color).
const PALETTES = [
  { bg: '#e3f3f1', border: '#2a9d8f', text: '#1f7a70' },
  { bg: '#fbebd8', border: '#b45309', text: '#8a4106' },
  { bg: '#e8e6fb', border: '#5b4fc4', text: '#453aa1' },
  { bg: '#fbe6e4', border: '#b3261e', text: '#8f1e18' },
  { bg: '#e2eefc', border: '#2563a8', text: '#1c4d84' },
];

function paletteFor(name) {
  const str = name || '';
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % PALETTES.length;
  }
  return PALETTES[Math.abs(hash)];
}

export default function DepartmentTag({ department }) {
  const p = paletteFor(department);
  return (
    <span
      className="dept-tag"
      style={{ background: p.bg, borderColor: p.border, color: p.text }}
    >
      {department}
    </span>
  );
}
