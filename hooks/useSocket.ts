'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const useSocket = (room?: string) => {
  const [isConnected, setIsConnected] = useState(false);
  const [transport, setTransport] = useState('N/A');
  const [isClient, setIsClient] = useState(false);

  // Ensure we're on the client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return; // Don't initialize on server

    if (!socket) {
      socket = io({
        path: '/socket.io',
      });

      socket.on('connect', () => {
        setIsConnected(true);
        setTransport(socket?.io.engine.transport.name || 'N/A');
        console.log('✅ Socket connected:', socket?.id);
      });

      socket.on('disconnect', () => {
        setIsConnected(false);
        console.log('❌ Socket disconnected');
      });

      socket.io.engine.on('upgrade', (transport) => {
        setTransport(transport.name);
      });
    }

    // Join room if specified
    if (room && socket) {
      socket.emit('join-room', room);
    }

    return () => {
      if (room && socket) {
        socket.emit('leave-room', room);
      }
    };
  }, [room, isClient]);

  return { socket: isClient ? socket : null, isConnected, transport };
};

// Helper function to get socket instance
export const getSocket = () => socket;
