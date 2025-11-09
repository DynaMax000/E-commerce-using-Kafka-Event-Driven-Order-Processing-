import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CreditCard, MapPin, Package, ArrowLeft, CheckCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';
import PaymentGateway from './PaymentGateway';

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (cart.length === 0) {
      navigate('/cart');
      return;
    }

    if (user?.addresses?.length > 0) {
      const defaultAddr = user.addresses.find(addr => addr.isDefault);
      setSelectedAddress(defaultAddr || user.addresses[0]);
    }

    fetchProductDetails();
  }, [cart, isAuthenticated, user]);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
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
      setLoading(false);
    }
  };

  const calculateSubtotal = () => {
    return cart.reduce((total, item) => {
      const product = products[item.productId];
      return total + (product ? product.price * item.quantity : 0);
    }, 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * 0.08;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      showToast({ message: 'Select a shipping address first', type: 'warning', duration: 3500 });
      return;
    }

    // Show payment gateway for card/paypal, skip for COD
    if (paymentMethod === 'card' || paymentMethod === 'paypal') {
      setShowPaymentGateway(true);
      return;
    }

    // Process COD order directly
    await processOrder({ paymentMethod: 'Cash on Delivery' });
  };

  const handlePaymentComplete = async (result) => {
    setPaymentResult(result);
    setShowPaymentGateway(false);
    await processOrder(result);
  };

  const handlePaymentCancel = () => {
    setShowPaymentGateway(false);
  };

  const processOrder = async (paymentDetails) => {
    try {
      setSubmitting(true);

      // Transform cart items to order items format
      const orderItems = cart.map(item => {
        const product = products[item.productId];
        return {
          productId: item.productId,
          productName: product.name,
          quantity: item.quantity,
          price: product.price
        };
      });

      // Create order using existing order pipeline
      const orderData = {
        customerId: user.userId,
        items: orderItems,
        shippingAddress: selectedAddress,
        paymentMethod: paymentDetails.paymentMethod || paymentMethod,
        paymentDetails: {
          transactionId: paymentDetails.transactionId,
          ...(paymentDetails.last4 && { last4: paymentDetails.last4 }),
          ...(paymentDetails.cardType && { cardType: paymentDetails.cardType }),
          ...(paymentDetails.email && { paypalEmail: paymentDetails.email })
        }
      };

      const response = await axios.post('http://localhost:5000/api/orders', orderData);
      
      setOrderId(response.data.orderId);
      setOrderPlaced(true);

      // Clear cart after successful order
      await clearCart();

      // Redirect to order timeline immediately
      navigate(`/order/${response.data.orderId}`);

    } catch (error) {
      console.error('Error placing order:', error);
      
      // Check if it's a Kafka/service unavailable error
      if (error.response?.status === 503) {
        showToast({ 
          message: error.response.data.message || 'Order processing service is temporarily unavailable. Please try again later.', 
          type: 'error', 
          duration: 7000 
        });
      } else if (error.response?.data?.message) {
        showToast({ 
          message: error.response.data.message, 
          type: 'error', 
          duration: 5000 
        });
      } else {
        showToast({ 
          message: 'Failed to place order. Please try again.', 
          type: 'error', 
          duration: 5000 
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h2>
          <p className="text-gray-600 mb-6">
            Your order has been received and is being processed.
          </p>
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600">Order ID</p>
            <p className="text-xl font-mono font-bold text-blue-600">{orderId}</p>
          </div>
          <p className="text-sm text-gray-500">
            Redirecting to order tracking...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/cart')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
        >
          <ArrowLeft size={20} />
          Back to Cart
        </button>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Forms */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Address */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="text-blue-600" size={24} />
                <h2 className="text-xl font-bold text-gray-900">Shipping Address</h2>
              </div>

              {user?.addresses?.length > 0 ? (
                <div className="space-y-3">
                  {user.addresses.map((address) => (
                    <label
                      key={address.addressId}
                      className={`block p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        selectedAddress?.addressId === address.addressId
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddress?.addressId === address.addressId}
                        onChange={() => setSelectedAddress(address)}
                        className="mr-3"
                      />
                      <div className="inline-block">
                        <div className="font-medium text-gray-900">
                          {address.type.charAt(0).toUpperCase() + address.type.slice(1)}
                          {address.isDefault && (
                            <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                              Default
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">
                          {address.street}, {address.city}, {address.state} {address.zipCode}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-gray-600 mb-4">No saved addresses</p>
                  <button className="text-blue-600 hover:text-blue-700 font-medium">
                    Add Address
                  </button>
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center gap-2 mb-4">
                <CreditCard className="text-blue-600" size={24} />
                <h2 className="text-xl font-bold text-gray-900">Payment Method</h2>
              </div>

              <div className="space-y-3">
                <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:border-gray-300">
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3"
                  />
                  <div>
                    <div className="font-medium text-gray-900">Credit/Debit Card</div>
                    <div className="text-sm text-gray-600">Pay with your card</div>
                  </div>
                </label>

                <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:border-gray-300">
                  <input
                    type="radio"
                    name="payment"
                    value="paypal"
                    checked={paymentMethod === 'paypal'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3"
                  />
                  <div>
                    <div className="font-medium text-gray-900">PayPal</div>
                    <div className="text-sm text-gray-600">Pay with PayPal</div>
                  </div>
                </label>

                <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:border-gray-300">
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3"
                  />
                  <div>
                    <div className="font-medium text-gray-900">Cash on Delivery</div>
                    <div className="text-sm text-gray-600">Pay when you receive</div>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                {cart.map((item) => {
                  const product = products[item.productId];
                  if (!product) return null;

                  return (
                    <div key={item.productId} className="flex gap-3">
                      <div className="w-16 h-16 bg-gray-200 rounded overflow-hidden flex-shrink-0">
                        <img
                          src={product.images[0] || 'https://via.placeholder.com/100'}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900 line-clamp-2">
                          {product.name}
                        </div>
                        <div className="text-sm text-gray-600">
                          Qty: {item.quantity} × ${product.price.toFixed(2)}
                        </div>
                      </div>
                      <div className="text-sm font-semibold text-gray-900">
                        ${(product.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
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

              <button
                onClick={handlePlaceOrder}
                disabled={submitting || !selectedAddress}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Package size={20} />
                    <span>Place Order</span>
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                By placing your order, you agree to our terms and conditions
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Gateway Modal */}
      {showPaymentGateway && (
        <PaymentGateway
          amount={calculateTotal()}
          onPaymentComplete={handlePaymentComplete}
          onCancel={handlePaymentCancel}
        />
      )}
    </div>
  );
}
