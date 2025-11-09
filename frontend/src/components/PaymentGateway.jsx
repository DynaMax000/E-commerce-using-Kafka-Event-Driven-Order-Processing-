import { useState } from 'react';
import { CreditCard, Wallet, Lock, AlertCircle } from 'lucide-react';

export default function PaymentGateway({ amount, onPaymentComplete, onCancel }) {
  const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' or 'paypal'
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  // Card form state
  const [cardData, setCardData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: ''
  });

  // PayPal form state
  const [paypalEmail, setPaypalEmail] = useState('');
  const [paypalPassword, setPaypalPassword] = useState('');

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const formatExpiryDate = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.slice(0, 2) + '/' + v.slice(2, 4);
    }
    return v;
  };

  const validateCard = () => {
    const cardNumberClean = cardData.cardNumber.replace(/\s+/g, '');
    
    if (cardNumberClean.length !== 16) {
      setError('Card number must be 16 digits');
      return false;
    }

    if (!cardData.cardName || cardData.cardName.length < 3) {
      setError('Please enter cardholder name');
      return false;
    }

    if (cardData.expiryDate.length !== 5) {
      setError('Please enter valid expiry date (MM/YY)');
      return false;
    }

    if (cardData.cvv.length !== 3 && cardData.cvv.length !== 4) {
      setError('Please enter valid CVV');
      return false;
    }

    return true;
  };

  const validatePayPal = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(paypalEmail)) {
      setError('Please enter valid PayPal email');
      return false;
    }

    if (paypalPassword.length < 6) {
      setError('Please enter PayPal password');
      return false;
    }

    return true;
  };

  const simulateCardPayment = async () => {
    // Simulate card processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Demo: Cards ending in '0000' will fail
    const cardNumberClean = cardData.cardNumber.replace(/\s+/g, '');
    if (cardNumberClean.endsWith('0000')) {
      throw new Error('Card declined - Insufficient funds');
    }

    // Demo: CVV '000' will fail
    if (cardData.cvv === '000') {
      throw new Error('Card declined - Invalid CVV');
    }

    // 95% success rate for other cards
    if (Math.random() > 0.95) {
      throw new Error('Card declined - Please try again');
    }

    return {
      success: true,
      transactionId: `CC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      paymentMethod: 'Credit Card',
      last4: cardNumberClean.slice(-4),
      cardType: getCardType(cardNumberClean)
    };
  };

  const simulatePayPalPayment = async () => {
    // Simulate PayPal processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Demo: Email 'fail@paypal.com' will fail
    if (paypalEmail === 'fail@paypal.com') {
      throw new Error('PayPal payment failed - Account verification required');
    }

    // Demo: Password 'failme' will fail
    if (paypalPassword === 'failme') {
      throw new Error('PayPal payment failed - Incorrect password');
    }

    // 98% success rate for PayPal
    if (Math.random() > 0.98) {
      throw new Error('PayPal payment failed - Please try again');
    }

    return {
      success: true,
      transactionId: `PP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      paymentMethod: 'PayPal',
      email: paypalEmail
    };
  };

  const getCardType = (cardNumber) => {
    if (cardNumber.startsWith('4')) return 'Visa';
    if (cardNumber.startsWith('5')) return 'Mastercard';
    if (cardNumber.startsWith('3')) return 'Amex';
    if (cardNumber.startsWith('6')) return 'Discover';
    return 'Card';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setProcessing(true);

    try {
      let result;

      if (paymentMethod === 'card') {
        if (!validateCard()) {
          setProcessing(false);
          return;
        }
        result = await simulateCardPayment();
      } else {
        if (!validatePayPal()) {
          setProcessing(false);
          return;
        }
        result = await simulatePayPalPayment();
      }

      onPaymentComplete(result);
    } catch (err) {
      setError(err.message);
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Payment Gateway</h2>
          <Lock className="text-green-600" size={24} />
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">Total Amount:</span>
            <span className="text-2xl font-bold text-blue-600">${amount.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment Method Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            type="button"
            onClick={() => setPaymentMethod('card')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors ${
              paymentMethod === 'card'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <CreditCard size={20} />
            Card
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod('paypal')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors ${
              paymentMethod === 'paypal'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Wallet size={20} />
            PayPal
          </button>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 flex items-start gap-2">
            <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {paymentMethod === 'card' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Card Number
                </label>
                <input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  maxLength="19"
                  value={cardData.cardNumber}
                  onChange={(e) =>
                    setCardData({ ...cardData, cardNumber: formatCardNumber(e.target.value) })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Demo: Use any 16-digit number (avoid ending in 0000)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cardholder Name
                </label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={cardData.cardName}
                  onChange={(e) =>
                    setCardData({ ...cardData, cardName: e.target.value.toUpperCase() })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    maxLength="5"
                    value={cardData.expiryDate}
                    onChange={(e) =>
                      setCardData({ ...cardData, expiryDate: formatExpiryDate(e.target.value) })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    CVV
                  </label>
                  <input
                    type="text"
                    placeholder="123"
                    maxLength="4"
                    value={cardData.cvv}
                    onChange={(e) =>
                      setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, '') })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  PayPal Email
                </label>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={paypalEmail}
                  onChange={(e) => setPaypalEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Demo: Use any email (avoid fail@paypal.com)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  PayPal Password
                </label>
                <input
                  type="password"
                  placeholder="Enter your PayPal password"
                  value={paypalPassword}
                  onChange={(e) => setPaypalPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Demo: Use any password (avoid 'failme')
                </p>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-xs text-yellow-800">
                  🔒 This is a simulation. No real PayPal credentials are required or stored.
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <button
              type="button"
              onClick={onCancel}
              disabled={processing}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={processing}
              className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {processing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Processing...
                </>
              ) : (
                <>
                  <Lock size={18} />
                  Pay ${amount.toFixed(2)}
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
          <Lock size={14} />
          <span>Secured payment simulation • Demo mode</span>
        </div>
      </div>
    </div>
  );
}
