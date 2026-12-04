const paths = {
  save: 'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12l4 4v12a2 2 0 0 1-2 2zM7 21v-8h10v8M7 3v5h8',
  open: 'M3 17V6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v2M5 20h13a2 2 0 0 0 2-1l2-7a1 1 0 0 0-1-1H7a2 2 0 0 0-2 1l-2 6a2 2 0 0 0 2 2z',
  undo: 'M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3',
  redo: 'm15 5 5 5-5 5m5-5H10a5 5 0 0 0 0 10h3',
  select: 'M4 3l14 9-7 1-3 7z',
  delete: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  neutral: 'M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z',
  point: 'm12 2 10 10-10 10L2 12z M10 16V8h3a2 2 0 0 1 0 4h-3',
  geometry: 'M12 3l9 16H3z',
  distance: 'M3 8h18v8H3zM7 8v4m5-4v3m5-3v4',
  vector: 'M4 20 20 4m-8 0h8v8',
  tag: 'M3 4h8l10 10-7 7L3 10zM7 8h.01',
  x: 'M3 12h18m-5-5 5 5-5 5',
  y: 'M12 21V3m-5 5 5-5 5 5',
  axes: 'M4 3v17h17M8 4h12v12M8 8h12M12 4v12M16 4v12M8 12h12',
  angle: 'M20 18H4L16 5m-5 13a7 7 0 0 0-2-5',
  magnitude: 'M5 3v18m14-18v18M8 15l8-6m-4 0h4v4',
  directions: 'M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4',
  position: 'M12 2v4m0 12v4M2 12h4m12 0h4M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z',
  charge: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8 12h8m-4-4v8',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
  moon: 'M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z',
};

export type IconName = keyof typeof paths;

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
