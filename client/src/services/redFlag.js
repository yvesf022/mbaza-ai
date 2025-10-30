// Very simple keyword-based red-flag detection (demo).
const RED_KEYWORDS = [
  'kubura guhumeka','gupfa','guhekenya','kuribwa umutima','kuribwa bikomeye','kuribwa mu gituza','ambaye ubuzima bubi'
];

export function detectRedFlags(text = '') {
  const t = text.toLowerCase();
  return RED_KEYWORDS.filter(k => t.includes(k));
}
