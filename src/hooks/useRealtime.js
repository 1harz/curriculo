import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

function getSessionId() {
  try {
    let id = sessionStorage.getItem('rf-session');
    if (!id) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem('rf-session', id);
    }
    return id;
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function useRealtime({ onRemoteRipple }) {
  const [stats, setStats] = useState({ online: 1, totalVisits: 0, visitors: [] });
  const [notes, setNotes] = useState([]);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const rippleCbRef = useRef(onRemoteRipple);
  rippleCbRef.current = onRemoteRipple;

  useEffect(() => {
    let active = true;

    // Initial HTTP hydration
    fetch(`${API_BASE}/api/stats`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setStats(data);
      })
      .catch(() => {});

    fetch(`${API_BASE}/api/notes`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.notes) setNotes(data.notes);
      })
      .catch(() => {});

    // Socket.IO connection
    const isMobile = /Mobi|Android|iPhone/i.test(navigator.userAgent);
    const socket = io(API_BASE || undefined, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 6,
      auth: {
        sessionId: getSessionId(),
        device: isMobile ? 'Mobile' : 'Desktop',
      },
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      if (active) setConnected(true);
    });
    socket.on('disconnect', () => {
      if (active) setConnected(false);
    });
    socket.on('presence:welcome', (payload) => {
      if (active && payload?.stats) setStats(payload.stats);
    });
    socket.on('presence:stats', (payload) => {
      if (active && payload) setStats(payload);
    });
    socket.on('notes:new', (note) => {
      if (!active || !note) return;
      setNotes((prev) => {
        if (prev.some((x) => x.id === note.id)) return prev;
        return [note, ...prev].slice(0, 20);
      });
    });
    socket.on('ink:ripple', (data) => {
      if (active && data) rippleCbRef.current?.(data);
    });

    return () => {
      active = false;
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const emitDrop = useCallback((pool, x, y) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('ink:drop', { pool, x, y });
    }
  }, []);

  const submitNote = useCallback(async ({ author, role, message }) => {
    const res = await fetch(`${API_BASE}/api/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author, role, message }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Falha ao publicar mensagem.');
    if (data.note) {
      setNotes((prev) => {
        if (prev.some((x) => x.id === data.note.id)) return prev;
        return [data.note, ...prev].slice(0, 20);
      });
    }
    return data.note;
  }, []);

  const submitContact = useCallback(async ({ name, email, subject, message }) => {
    const res = await fetch(`${API_BASE}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, subject, message }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Falha ao enviar contato.');
    return data;
  }, []);

  return {
    stats,
    notes,
    connected,
    emitDrop,
    submitNote,
    submitContact,
  };
}
