// ============================================
// src/main.jsx — React Entry Point
// ============================================
// PURPOSE: This file mounts our React app into the HTML page.
//          It renders <App /> inside the #root div in index.html.
// ============================================

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
