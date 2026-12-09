import React from 'react';

// Small collection-tube / specimen-cup icon in the colour of the cap.
export default function SampleTube({ tube, size = 30 }) {
  const w = size * 0.5;
  const h = size;
  const outline = '#94A3B8';
  const light = tube.id === 'sterile';
  const capStroke = light ? '#9CA3AF' : 'rgba(0,0,0,.18)';

  if (tube.kind === 'cup') {
    return (
      <svg width={size} height={size} viewBox="0 0 30 30" role="img" aria-label={tube.label}>
        <rect x="3" y="3" width="24" height="8" rx="2.5" fill={tube.hex} stroke={capStroke} />
        <path d="M5 11h20l-2 15.5a2.5 2.5 0 0 1-2.5 2H9.5A2.5 2.5 0 0 1 7 26.5z" fill="rgba(186,230,253,.28)" stroke={outline} strokeWidth="1.4" />
        <path d="M6.6 19h16.8l-1 7.5a2.5 2.5 0 0 1-2.5 2H10a2.5 2.5 0 0 1-2.5-2z" fill={tube.id === 'urine' ? '#FDE047' : '#BFDBFE'} opacity=".75" />
      </svg>
    );
  }
  return (
    <svg width={w} height={h} viewBox="0 0 15 30" role="img" aria-label={tube.label}>
      <rect x="0.7" y="0.7" width="13.6" height="7.6" rx="2.2" fill={tube.hex} stroke={capStroke} />
      <path d="M2.4 8.3h10.2v16.2a5.1 5.1 0 0 1-10.2 0z" fill="rgba(186,230,253,.28)" stroke={outline} strokeWidth="1.3" />
      <path d="M2.9 15.5h9.2v9a4.6 4.6 0 0 1-9.2 0z" fill={tube.hex} opacity=".55" />
      <rect x="4" y="10" width="1.6" height="9" rx=".8" fill="#fff" opacity=".55" />
    </svg>
  );
}
