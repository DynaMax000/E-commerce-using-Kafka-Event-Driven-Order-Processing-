import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, XCircle, Clock, ArrowLeft, Wifi, WifiOff } from 'lucide-react';
import { wsClient } from '../services/websocket';

const OrderTimeline = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);

  useEffect(() => {
    fetchOrderDetails();
    
    // Connect WebSocket and subscribe after connection
    const connectAndSubscribe = async () => {
      if (!wsClient.isConnected()) {
        wsClient.connect();
        // Wait a moment for connection to establish
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      // Subscribe to this order
      if (wsClient.isConnected()) {
        wsClient.subscribe(orderId);
        setWsConnected(true);
      }
    };

    connectAndSubscribe();

    // Listen for WebSocket events
    const handleConnected = () => {
      setWsConnected(true);
      console.log('✅ WebSocket connected, subscribing to order:', orderId);
      wsClient.subscribe(orderId);
    };

    const handleDisconnected = () => {
      setWsConnected(false);
    };

    const handleOrderUpdate = (data) => {
      if (data.orderId === orderId) {
        console.log('📊 Received order update:', data.event);
        // Add new event to the list
        setEvents(prev => [...prev, data.event]);
        // Refresh full order details
        fetchOrderDetails();
      }
    };

    const handleSubscribed = (data) => {
      console.log('✅ Subscribed to order:', data?.orderId || orderId);
    };

    wsClient.on('connected', handleConnected);
    wsClient.on('disconnected', handleDisconnected);
    wsClient.on('order-update', handleOrderUpdate);
    wsClient.on('subscribed', handleSubscribed);

    // Poll every 3 seconds regardless of WebSocket status for reliability
    const pollInterval = setInterval(() => {
      fetchOrderDetails();
    }, 3000);

    return () => {
      wsClient.off('connected', handleConnected);
      wsClient.off('disconnected', handleDisconnected);
      wsClient.off('order-update', handleOrderUpdate);
      wsClient.off('subscribed', handleSubscribed);
      wsClient.unsubscribe();
      clearInterval(pollInterval);
    };
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      const [orderResponse, eventsResponse] = await Promise.all([
        axios.get(`/api/orders/${orderId}`),
        axios.get(`/api/orders/${orderId}/events`)
      ]);
      setOrder(orderResponse.data);
      setEvents(eventsResponse.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching order details:', error);
      setLoading(false);
    }
  };

  const getEventMessage = (event) => {
    const { eventType, payload } = event;
    
    switch (eventType) {
      case 'OrderCreated':
        return 'Your order has been placed successfully and is awaiting approval.';
      case 'InventoryReserved':
        return 'Inventory has been reserved for your items.';
      case 'InventoryReservationFailed':
        return `❌ Inventory Error: ${payload.reason || 'Unable to reserve items'}`;
      case 'PaymentAuthorized':
        return `Payment of $${payload.amount?.toFixed(2)} has been authorized successfully.`;
      case 'PaymentAuthorizationFailed':
        return `❌ Payment Failed: ${payload.reason || 'Payment could not be processed'}`;
      case 'OrderShipped':
        return `Your order has been shipped via ${payload.carrier || 'courier'}. Tracking: ${payload.trackingNumber}`;
      case 'ShippingFailed':
        return `❌ Shipping Error: ${payload.reason || 'Unable to create shipment'}`;
      case 'OrderCompleted':
        return '🎉 Your order has been completed successfully!';
      default:
        return eventType;
    }
  };

  const getEventIcon = (eventType, status) => {
    if (eventType.includes('Failed')) {
      return <XCircle className="w-6 h-6 text-red-500" />;
    } else if (eventType === 'OrderCompleted') {
      return <CheckCircle className="w-6 h-6 text-green-500" />;
    } else {
      return <Clock className="w-6 h-6 text-yellow-500" />;
    }
  };

  const getEventColor = (eventType) => {
    if (eventType.includes('Failed')) return 'border-red-500';
    if (eventType.includes('Shipped')) return 'border-green-500';
    if (eventType.includes('Authorized')) return 'border-blue-500';
    if (eventType.includes('Reserved')) return 'border-purple-500';
    return 'border-gray-300';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 max-w-5xl mx-auto">
      {/* Header */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center text-primary-600 hover:text-primary-700 mb-6"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        <span className="text-sm sm:text-base">Back to Dashboard</span>
      </button>

      {/* WebSocket Status Indicator */}
      <div className={`mb-4 p-3 rounded-lg flex items-center gap-2 ${wsConnected ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}>
        {wsConnected ? (
          <>
            <Wifi className="w-4 h-4" />
            <span className="text-xs sm:text-sm font-medium">Live updates active</span>
          </>
        ) : (
          <>
            <WifiOff className="w-4 h-4" />
            <span className="text-xs sm:text-sm font-medium">Polling for updates</span>
          </>
        )}
      </div>

      {/* Order Info */}
      <div className="card mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Order Timeline</h2>
        {order && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <p className="text-xs sm:text-sm text-gray-500">Order ID</p>
              <p className="font-semibold text-sm sm:text-base break-all">{order.orderId.slice(0, 12)}...</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-gray-500">Customer</p>
              <p className="font-semibold text-sm sm:text-base">{order.customerId}</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-gray-500">Status</p>
              <p className="font-semibold text-sm sm:text-base">{order.status}</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-gray-500">Total Amount</p>
              <p className="font-semibold text-sm sm:text-base">${order.totalAmount?.toFixed(2)}</p>
            </div>
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="card">
        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-6">Event History</h3>
        <div className="space-y-4">
          {events.length === 0 ? (
            <p className="text-gray-500 text-center py-8 text-sm sm:text-base">No events yet</p>
          ) : (
            events.map((event, index) => (
              <div
                key={event._id || index}
                className={`relative pl-6 sm:pl-8 pb-6 border-l-2 ${getEventColor(event.eventType)} ${
                  index === events.length - 1 ? 'border-l-0' : ''
                }`}
              >
                <div className="absolute -left-3 top-0 bg-white">
                  {getEventIcon(event.eventType, event.status)}
                </div>
                <div className={`rounded-lg p-3 sm:p-4 ${event.eventType.includes('Failed') ? 'bg-red-50 border-2 border-red-200' : 'bg-gray-50'}`}>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-2 gap-1">
                    <h4 className={`font-semibold text-sm sm:text-base ${event.eventType.includes('Failed') ? 'text-red-900' : 'text-gray-900'}`}>
                      {event.eventType}
                    </h4>
                    <span className="text-xs text-gray-500">
                      {new Date(event.timestamp).toLocaleString()}
                    </span>
                  </div>
                  
                  {/* User-friendly message */}
                  <p className={`text-xs sm:text-sm mb-2 ${event.eventType.includes('Failed') ? 'text-red-700 font-medium' : 'text-gray-700'}`}>
                    {getEventMessage(event)}
                  </p>
                  
                  {/* Technical details (collapsible) */}
                  {event.payload && (
                    <details className="mt-2">
                      <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
                        View technical details
                      </summary>
                      <pre className="text-xs text-gray-600 bg-white p-2 rounded mt-2 overflow-x-auto">
                        {JSON.stringify(event.payload, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderTimeline;
