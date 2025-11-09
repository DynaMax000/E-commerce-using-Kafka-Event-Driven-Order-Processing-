import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Package, TrendingUp, AlertCircle, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';
import ConfirmModal from './ConfirmModal';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, isAdmin, isAuthenticated, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    failed: 0
  });
  const [updating, setUpdating] = useState(false);
  const { showToast } = useToast();
  
  // Modal state
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    action: null,
    loading: false
  });

  useEffect(() => {
    // Redirect non-admin users
    if (!authLoading && (!isAuthenticated || !isAdmin)) {
      navigate('/');
    }
  }, [isAuthenticated, isAdmin, authLoading, navigate]);

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      fetchOrders();
      fetchStats();
      
      // Auto-refresh every 5 seconds
      const interval = setInterval(() => {
        fetchOrders();
        fetchStats();
      }, 5000);
      
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, isAdmin]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/orders/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'PROCESSING':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleApproveOrder = async (orderId) => {
    setConfirmState((s) => ({ ...s, loading: true }));
    try {
      await axios.patch(`http://localhost:5000/api/orders/${orderId}/status`, {
        status: 'PROCESSING'
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      showToast({ message: 'Order approved successfully', type: 'success' });
      fetchOrders();
      fetchStats();
    } catch (error) {
      console.error('Error approving order:', error);
      showToast({ message: 'Failed to approve order: ' + (error.response?.data?.error || error.message), type: 'error', duration: 5000 });
    } finally {
      setConfirmState({ ...confirmState, open: false, loading: false });
    }
  };

  const handleRejectOrder = async (orderId) => {
    setConfirmState((s) => ({ ...s, loading: true }));
    try {
      await axios.patch(`http://localhost:5000/api/orders/${orderId}/status`, {
        status: 'FAILED'
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      showToast({ message: 'Order rejected', type: 'warning', duration: 3500 });
      fetchOrders();
      fetchStats();
    } catch (error) {
      console.error('Error rejecting order:', error);
      showToast({ message: 'Failed to reject order: ' + (error.response?.data?.error || error.message), type: 'error', duration: 5000 });
    } finally {
      setConfirmState({ ...confirmState, open: false, loading: false });
    }
  };

  const openApproveModal = (orderId, orderNumber) => {
    setConfirmState({
      open: true,
      title: 'Approve Order',
      message: `Are you sure you want to approve order ${orderNumber}? This will move the order to processing.`,
      confirmLabel: 'Approve',
      cancelLabel: 'Cancel',
      action: () => handleApproveOrder(orderId),
      loading: false
    });
  };

  const openRejectModal = (orderId, orderNumber) => {
    setConfirmState({
      open: true,
      title: 'Reject Order',
      message: `Are you sure you want to reject order ${orderNumber}? This action cannot be undone and will mark the order as failed.`,
      confirmLabel: 'Reject',
      cancelLabel: 'Cancel',
      action: () => handleRejectOrder(orderId),
      loading: false
    });
  };

  const closeModal = () => {
    if (confirmState.loading) return;
    setConfirmState((s) => ({ ...s, open: false }));
  };

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Don't render if not admin (will redirect)
  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Order Dashboard</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium opacity-90">Total Orders</p>
              <p className="text-3xl font-bold mt-2">{stats.total}</p>
            </div>
            <Package className="w-12 h-12 opacity-80" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium opacity-90">Pending</p>
              <p className="text-3xl font-bold mt-2">{stats.pending}</p>
            </div>
            <Clock className="w-12 h-12 opacity-80" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium opacity-90">Completed</p>
              <p className="text-3xl font-bold mt-2">{stats.completed}</p>
            </div>
            <TrendingUp className="w-12 h-12 opacity-80" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium opacity-90">Failed</p>
              <p className="text-3xl font-bold mt-2">{stats.failed}</p>
            </div>
            <AlertCircle className="w-12 h-12 opacity-80" />
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-3">
          <h3 className="text-xl font-semibold text-gray-900">All Orders - Admin Dashboard</h3>
          <Link
            to="/create-order"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium text-center"
          >
            + Create Manual Order
          </Link>
        </div>
        <div className="overflow-x-auto -mx-6 sm:mx-0">
          <div className="inline-block min-w-full align-middle">
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order ID
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="hidden md:table-cell px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-3 sm:px-6 py-8 text-center text-gray-500">
                        No orders found
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order.orderId} className="hover:bg-gray-50">
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          <span className="hidden sm:inline">{order.orderId.slice(0, 8)}...</span>
                          <span className="sm:hidden">{order.orderId.slice(0, 6)}</span>
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {order.customerId}
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          ${order.totalAmount?.toFixed(2) || '0.00'}
                        </td>
                        <td className="hidden md:table-cell px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                            <Link
                              to={`/order/${order.orderId}`}
                              className="text-blue-600 hover:text-blue-900 font-medium"
                            >
                              View
                            </Link>
                            {order.status === 'PENDING' && (
                              <>
                                <button
                                  onClick={() => openApproveModal(order.orderId, order.orderId.slice(0, 8))}
                                  disabled={confirmState.loading}
                                  className="inline-flex items-center gap-1 text-green-600 hover:text-green-900 disabled:opacity-50 font-medium text-xs sm:text-sm"
                                  title="Approve Order"
                                >
                                  <CheckCircle size={14} /> <span className="hidden sm:inline">Approve</span>
                                </button>
                                <button
                                  onClick={() => openRejectModal(order.orderId, order.orderId.slice(0, 8))}
                                  disabled={confirmState.loading}
                                  className="inline-flex items-center gap-1 text-red-600 hover:text-red-900 disabled:opacity-50 font-medium text-xs sm:text-sm"
                                  title="Reject Order"
                                >
                                  <XCircle size={14} /> <span className="hidden sm:inline">Reject</span>
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      </div>
      
      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        cancelLabel={confirmState.cancelLabel}
        loading={confirmState.loading}
        onCancel={closeModal}
        onConfirm={confirmState.action}
      />
    </div>
  );
};

export default Dashboard;
