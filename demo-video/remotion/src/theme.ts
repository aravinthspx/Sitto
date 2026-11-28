import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/jetbrains-mono';

// SITTO "campus paper" brand, taken from frontdend/src/styles/paper.css
export const C = {
  paper: '#F3F0E8',
  paperDeep: '#ECE8DE',
  ink: '#15140F',
  rule: '#E6E1D6',
  grey: '#6E6A60',
  cobalt: '#2E4BFF',
  lime: '#D7FF3A',
  free: '#3CCB74',
  reserved: '#F4C445',
  taken: '#EE6A6E',
};

export const F = {
  heading: "'Bricolage Grotesque Variable', system-ui, sans-serif",
  body: "'Instrument Sans Variable', system-ui, sans-serif",
  mono: "'JetBrains Mono Variable', ui-monospace, monospace",
};

export const paperBg: React.CSSProperties = {
  backgroundColor: C.paper,
  backgroundImage: 'radial-gradient(rgb(21 20 15 / 0.08) 1.4px, transparent 1.8px)',
  backgroundSize: '30px 30px',
};

export const inkBg: React.CSSProperties = {
  backgroundColor: C.ink,
  backgroundImage: 'radial-gradient(rgb(255 255 255 / 0.08) 1.4px, transparent 1.8px)',
  backgroundSize: '26px 26px',
};
