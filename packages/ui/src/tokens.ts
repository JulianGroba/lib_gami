export const colors = {
  paper: "#f7f2e8",
  paperDeep: "#efe6d5",
  card: "#fffdf7",
  ink: "#1d2b25",
  ink2: "#3d4d45",
  muted: "#6c7a72",
  green: "#2b473a",
  greenDark: "#1b2f26",
  terra: "#b25a3b",
  gold: "#c39a4f",
  line: "#ddd2bf",
} as const;

export const font = {
  display: '"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif',
  sans: '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif',
  mono: 'ui-monospace, "SFMono-Regular", Consolas, monospace',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 40,
  "2xl": 64,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 26,
  full: 999,
} as const;
