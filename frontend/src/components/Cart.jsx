import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from './ConfirmModal';
import { useToast } from './Toast';

export default function Cart() {
  const navigate = useNavigate();
  const { cart, updateQuantity, removeFromCart, clearCart, loading } = useCart();
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState({});
  const [loadingProducts, setLoadingProducts] = useState(true);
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
    if (cart.length > 0) {
      fetchProductDetails();
    } else {
      setLoadingProducts(false);
    }
  }, [cart]);

  const fetchProductDetails = async () => {
    try {
      setLoadingProducts(true);
      const productIds = cart.map(item => item.productId);
      const promises = productIds.map(id =>
        axios.get(`http://localhost:5000/api/products/${id}`)
      );
      const responses = await Promise.all(promises);
      
      const productMap = {};
      responses.forEach(response => {
        productMap[response.data.productId] = response.data;
      });
      
      setProducts(productMap);
    } catch (error) {
      console.error('Error fetching product details:', error);
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    await updateQuantity(productId, newQuantity);
  };

  const openRemoveItemModal = (productId) => {
    const product = products[productId];
    setConfirmState({
      open: true,
      title: 'Remove Item',
      message: `Remove "${product?.name || 'this product'}" from your cart?`,
      confirmLabel: 'Remove',
      cancelLabel: 'Cancel',
      action: () => handleRemoveItem(productId),
      loading: false
    });
  };

  const openClearCartModal = () => {
    setConfirmState({
      open: true,
      title: 'Clear Cart',
      message: 'Are you sure you want to remove all items from your cart? This cannot be undone.',
      confirmLabel: 'Clear Cart',
      cancelLabel: 'Cancel',
      action: handleClearCart,
      loading: false
    });
  };

  const handleRemoveItem = async (productId) => {
    setConfirmState((s) => ({ ...s, loading: true }));
    try {
      await removeFromCart(productId);
      showToast({ type: 'success', message: 'Item removed from cart.' });
    } catch (err) {
      showToast({ type: 'error', message: 'Failed to remove item.' });
    } finally {
      setConfirmState({ ...confirmState, open: false, loading: false });
    }
  };

  const handleClearCart = async () => {
    setConfirmState((s) => ({ ...s, loading: true }));
    try {
      await clearCart();
      showToast({ type: 'success', message: 'Cart cleared.' });
    } catch (err) {
      showToast({ type: 'error', message: 'Failed to clear cart.' });
    } finally {
      setConfirmState({ ...confirmState, open: false, loading: false });
    }
  };

  const closeModal = () => {
    if (confirmState.loading) return; // prevent closing while processing
    setConfirmState((s) => ({ ...s, open: false }));
  };

  const calculateSubtotal = () => {
    return cart.reduce((total, item) => {
      const product = products[item.productId];
      return total + (product ? product.price * item.quantity : 0);
    }, 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * 0.08; // 8% tax
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  if (loadingProducts || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <ShoppingBag size={64} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Add some products to get started</p>
            <Link
              to="/products"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/products')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
        >
          <ArrowLeft size={20} />
          Continue Shopping
        </button>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-lg shadow-md">
              {cart.map((item) => {
                const product = products[item.productId];
                if (!product) return null;

                return (
                  <div key={item.productId} className="p-6 border-b border-gray-200 last:border-b-0">
                    <div className="flex gap-4">
                      <div className="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={product.images[0] || 'https://via.placeholder.com/200'}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1">
                        <Link
                          to={`/product/${product.productId}`}
                          className="font-semibold text-lg text-gray-900 hover:text-blue-600 block mb-1"
                        >
                          {product.name}
                        </Link>
                        <p className="text-gray-600 text-sm mb-2">{product.category}</p>
                        <div className="text-xl font-bold text-blue-600">
                          ${product.price.toFixed(2)}
                        </div>
                      </div>

                      <div className="flex flex-col items-end justify-between">
                        <button
                          onClick={() => openRemoveItemModal(item.productId)}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          <Trash2 size={20} />
                        </button>

                        <div className="flex items-center border border-gray-300 rounded-lg">
                          <button
                            onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                            className="p-2 hover:bg-gray-100 transition-colors"
                          >
                            <Minus size={16} />
                          </button>
                          <span className="px-4 py-2 font-semibold min-w-[3rem] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                            disabled={item.quantity >= product.stock}
                            className="p-2 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Plus size={16} />
                          </button>
                        </div>

                        <div className="text-lg font-semibold text-gray-900">
                          ${(product.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="p-6">
                <button
                  onClick={openClearCartModal}
                  className="text-red-600 hover:text-red-700 font-medium"
                >
                  Clear Cart
                </button>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({cart.length} items)</span>
                  <span>${calculateSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax (8%)</span>
                  <span>${calculateTax().toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-200 pt-3 flex justify-between text-xl font-bold text-gray-900">
                  <span>Total</span>
                  <span>${calculateTotal().toFixed(2)}</span>
                </div>
              </div>

              {isAuthenticated ? (
                <Link
                  to="/checkout"
                  className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg text-center transition-colors"
                >
                  Proceed to Checkout
                </Link>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600 text-center">
                    Please sign in to checkout
                  </p>
                  <Link
                    to="/login"
                    className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg text-center transition-colors"
                  >
                    Sign In
                  </Link>
                </div>
              )}

              <div className="mt-6 text-center">
                <Link
                  to="/products"
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Continue Shopping
                </Link>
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
}
