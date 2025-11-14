import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

let io: SocketIOServer | null = null;

export const initializeSocket = (httpServer: HTTPServer) => {
  if (io) {
    return io;
  }

  io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
    path: '/api/socket',
  });

  io.on('connection', (socket) => {
    console.log('✅ Client connected:', socket.id);

    socket.on('disconnect', () => {
      console.log('❌ Client disconnected:', socket.id);
    });

    // Join specific rooms based on user role
    socket.on('join-room', (room: string) => {
      socket.join(room);
      console.log(`👤 Socket ${socket.id} joined room: ${room}`);
    });

    socket.on('leave-room', (room: string) => {
      socket.leave(room);
      console.log(`👋 Socket ${socket.id} left room: ${room}`);
    });
  });

  return io;
};

export const getIO = (): SocketIOServer | null => {
  if (!io) {
    console.warn('⚠️  Socket.IO not initialized!');
  }
  return io;
};

// Event emitters for specific actions
export const emitOrderUpdate = (eventType: string, orderData: any) => {
  const socketIO = getIO();
  if (socketIO) {
    // Emit to all connected clients
    socketIO.emit('order-update', { type: eventType, data: orderData });
    
    // Emit to specific rooms
    socketIO.to('kitchen').emit('order-update', { type: eventType, data: orderData });
    socketIO.to('waiter').emit('order-update', { type: eventType, data: orderData });
    socketIO.to('admin').emit('order-update', { type: eventType, data: orderData });
    
    console.log(`📡 Emitted ${eventType} for order ${orderData.id}`);
  }
};

export const emitTableUpdate = (tableData: any) => {
  const socketIO = getIO();
  if (socketIO) {
    socketIO.emit('table-update', tableData);
    socketIO.to('admin').emit('table-update', tableData);
    console.log(`📡 Emitted table update for table ${tableData.tableNumber}`);
  }
};

export const emitMenuUpdate = (menuData: any) => {
  const socketIO = getIO();
  if (socketIO) {
    socketIO.emit('menu-update', menuData);
    console.log(`📡 Emitted menu update`);
  }
};
