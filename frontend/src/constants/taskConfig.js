// ============================================
// src/constants/taskConfig.js — Shared App Configuration
// ============================================

export const API_URL = import.meta.env.VITE_API_URL || '/api/tasks';

export const ACCENT_STORAGE_KEY = 'taskflow_accent_color';

export const ACCENT_PRESETS = [
  { name: 'Indigo',  color: '#6366f1' },
  { name: 'Violet',  color: '#8b5cf6' },
  { name: 'Cyan',    color: '#06b6d4' },
  { name: 'Emerald', color: '#10b981' },
  { name: 'Rose',    color: '#f43f5e' },
  { name: 'Amber',   color: '#f59e0b' },
];

export const PRIORITY_CONFIG = {
  high:   { color: '#f87171', bg: 'rgba(248, 113, 113, 0.14)', border: 'rgba(248, 113, 113, 0.35)', label: 'High' },
  medium: { color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.14)',  border: 'rgba(251, 191, 36, 0.35)',  label: 'Medium' },
  low:    { color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.14)',  border: 'rgba(96, 165, 250, 0.35)',  label: 'Low' },
};

export const KANBAN_COLUMNS = [
  { key: 'pending',     title: 'To Do',       accent: '#818cf8', bgTint: 'rgba(99, 102, 241, 0.10)', dropBorder: '#818cf8' },
  { key: 'in_progress', title: 'In Progress', accent: '#fbbf24', bgTint: 'rgba(245, 158, 11, 0.10)', dropBorder: '#fbbf24' },
  { key: 'completed',   title: 'Done',        accent: '#34d399', bgTint: 'rgba(16, 185, 129, 0.10)', dropBorder: '#34d399' },
];

export const STATUS_BADGE = {
  pending:     { label: '◷ To Do',       color: '#a5b4fc', bg: 'rgba(99, 102, 241, 0.15)', border: 'rgba(99, 102, 241, 0.35)' },
  in_progress: { label: '⚡ In Progress', color: '#fcd34d', bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.35)' },
  completed:   { label: '✓ Done',        color: '#6ee7b7', bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.35)' },
};

export const TAG_CONFIG = {
  work:     { label: 'Work',     color: '#60a5fa', bg: 'rgba(59, 130, 246, 0.15)',  border: 'rgba(59, 130, 246, 0.35)' },
  personal: { label: 'Personal', color: '#2dd4bf', bg: 'rgba(20, 184, 166, 0.15)',  border: 'rgba(20, 184, 166, 0.35)' },
  bug:      { label: 'Bug',      color: '#f87171', bg: 'rgba(239, 68, 68, 0.15)',   border: 'rgba(239, 68, 68, 0.35)' },
  feature:  { label: 'Feature',  color: '#c084fc', bg: 'rgba(168, 85, 247, 0.15)',  border: 'rgba(168, 85, 247, 0.35)' },
  epic:     { label: 'Epic',     color: '#f472b6', bg: 'rgba(236, 72, 153, 0.15)',  border: 'rgba(236, 72, 153, 0.35)' },
};

export const TAG_OPTIONS = Object.entries(TAG_CONFIG).map(([value, cfg]) => ({
  value,
  label: cfg.label,
}));
