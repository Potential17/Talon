// ============================================
// src/hooks/useDebounce.js — Debounce Hook
// ============================================
import { useState, useEffect } from 'react';

export function useDebounce(value, delayMs = 200) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
