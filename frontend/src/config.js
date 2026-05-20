/**
 * Backend URL for REST + Socket.IO (direct in dev — avoids Vite WS proxy ECONNABORTED).
 */
export const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3001';
