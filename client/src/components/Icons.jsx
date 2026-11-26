// Íconos genéricos propios (no reproducen marcas).
const base = { width: 26, height: 26, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const IconChat = (p) => (
  <svg {...base} {...p}><path d="M21 12a8 8 0 0 1-11.7 7L4 20l1.2-4.2A8 8 0 1 1 21 12Z" /><path d="M9 10h6M9 13.5h4" /></svg>
);
export const IconForm = (p) => (
  <svg {...base} {...p}><rect x="4" y="3" width="13" height="18" rx="2" /><path d="M8 8h5M8 12h5" /><circle cx="18" cy="17" r="3.2" fill="currentColor" stroke="none" /></svg>
);
export const IconStore = (p) => (
  <svg {...base} {...p}><path d="M4 9 5.5 4h13L20 9M4 9v10h16V9M4 9c0 1.7 1.3 3 2.7 3S9.3 10.700 9.300 9c0 1.700 1.300 3 2.700 3s2.700-1.300 2.700-3c0 1.700 1.300 3 2.700 3S20 10.700 20 9" /></svg>
);
export const IconBack = (p) => (
  <svg {...base} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
);
export const IconHome = (p) => (<svg {...base} width={22} height={22} {...p}><path d="M4 11 12 4l8 7v9H4z" /></svg>);
export const IconAuth = (p) => (<svg {...base} width={22} height={22} {...p}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6" /></svg>);
export const IconCal = (p) => (<svg {...base} width={22} height={22} {...p}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>);
export const IconUser = (p) => (<svg {...base} width={22} height={22} {...p}><circle cx="12" cy="8" r="4" /><path d="M5 20c1-4 4-5 7-5s6 1 7 5" /></svg>);
export const IconCheck = (p) => (<svg {...base} {...p}><path d="m5 12 5 5 9-10" /></svg>);
export const IconShare = (p) => (<svg {...base} width={20} height={20} {...p}><circle cx="6" cy="12" r="2.500" /><circle cx="18" cy="6" r="2.500" /><circle cx="18" cy="18" r="2.500" /><path d="m8.200 10.800 7.600-3.600M8.200 13.200l7.600 3.600" /></svg>);
export const IconCopy = (p) => (<svg {...base} width={20} height={20} {...p}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg>);
