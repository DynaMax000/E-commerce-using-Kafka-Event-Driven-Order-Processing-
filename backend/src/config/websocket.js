import WebSocket, { WebSocketServer } from 'ws';
import { logger } from '../config/logger.js';

let wss = null;
const clients = new Map(); // Map<orderId, Set<WebSocket>>

export const initWebSocketServer = (server) => {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    logger.info('WebSocket client connected');
    
    let subscribedOrderId = null;

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === 'subscribe' && data.orderId) {
          // Subscribe to order updates
          subscribedOrderId = data.orderId;
          
          if (!clients.has(subscribedOrderId)) {
            clients.set(subscribedOrderId, new Set());
          }
          clients.get(subscribedOrderId).add(ws);
          
          logger.info(`Client subscribed to order: ${subscribedOrderId}`);
          
          ws.send(JSON.stringify({
            type: 'subscribed',
            orderId: subscribedOrderId,
            message: 'Successfully subscribed to order updates'
          }));
        } else if (data.type === 'unsubscribe') {
          if (subscribedOrderId) {
            const orderClients = clients.get(subscribedOrderId);
            if (orderClients) {
              orderClients.delete(ws);
              if (orderClients.size === 0) {
                clients.delete(subscribedOrderId);
              }
            }
          }
        } else if (data.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }));
        }
      } catch (error) {
        logger.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      logger.info('WebSocket client disconnected');
      
      // Remove client from subscriptions
      if (subscribedOrderId) {
        const orderClients = clients.get(subscribedOrderId);
        if (orderClients) {
          orderClients.delete(ws);
          if (orderClients.size === 0) {
            clients.delete(subscribedOrderId);
          }
        }
      }
    });

    ws.on('error', (error) => {
      logger.error('WebSocket error:', error);
    });

    // Send initial connection message
    ws.send(JSON.stringify({
      type: 'connected',
      message: 'WebSocket connection established'
    }));
  });

  logger.info('WebSocket server initialized on /ws');
};

export const broadcastOrderUpdate = (orderId, event) => {
  const orderClients = clients.get(orderId);
  
  if (!orderClients || orderClients.size === 0) {
    return;
  }

  const message = JSON.stringify({
    type: 'order-update',
    orderId,
    event: {
      eventType: event.eventType,
      timestamp: event.timestamp,
      payload: event.payload
    }
  });

  let sentCount = 0;
  orderClients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
      sentCount++;
    }
  });

  logger.info(`Broadcast order update to ${sentCount} clients for order: ${orderId}`);
};

export const broadcastStockUpdate = (productId, newStock) => {
  if (!wss) return;

  const message = JSON.stringify({
    type: 'stock-update',
    productId,
    stock: newStock,
    timestamp: new Date().toISOString()
  });

  let sentCount = 0;
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
      sentCount++;
    }
  });

  logger.info(`Broadcast stock update for ${productId} to ${sentCount} clients. New stock: ${newStock}`);
};


export const getWebSocketStats = () => {
  let totalClients = 0;
  clients.forEach((clientSet) => {
    totalClients += clientSet.size;
  });

  return {
    connectedClients: totalClients,
    subscribedOrders: clients.size,
    subscriptions: Array.from(clients.entries()).map(([orderId, clientSet]) => ({
      orderId,
      clients: clientSet.size
    }))
  };
};
