import { useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { API_BASE } from '../config';

const defaultSnap = {
  tick: 0,
  rps: 800,
  hypeScore: 0,
  signals: {},
  forecast: [],
  capaState: 'NORMAL',
  reactive: { pods: 2, p99: 120, slaViolated: false },
  predictive: { pods: 2, p99: 120, slaViolated: false },
  capas: { pods: 2, p99: 120, slaViolated: false, standby: 0 },
  log: [],
  history: [],
  config: { running: false, demoMode: true, speed: 1 },
};

/**
 * Socket.IO simulation hook.
 * @returns {object} Simulation state and controls.
 */
export function useSimulation() {
  const [snap, setSnap] = useState(defaultSnap);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const s = io(API_BASE, {
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: 15,
      reconnectionDelay: 1000,
      timeout: 20000,
    });
    s.on('simulation', setSnap);
    s.on('connect_error', () => {
      /* backend not up yet — polling will retry */
    });
    setSocket(s);

    fetch(`${API_BASE}/api/state`)
      .then((r) => r.json())
      .then(setSnap)
      .catch(() => {});

    return () => {
      s.removeAllListeners();
      s.disconnect();
    };
  }, []);

  const start = useCallback(() => socket?.emit('start'), [socket]);
  const pause = useCallback(() => socket?.emit('pause'), [socket]);
  const reset = useCallback(() => socket?.emit('reset'), [socket]);
  const inject = useCallback((eventId) => socket?.emit('inject', { eventId }), [socket]);
  const setConfig = useCallback(
    (cfg) => {
      socket?.emit('config', cfg);
    },
    [socket]
  );

  return { snap, start, pause, reset, inject, setConfig };
}
