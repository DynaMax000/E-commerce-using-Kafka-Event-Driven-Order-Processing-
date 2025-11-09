import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Package, Store, Menu, X } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { ToastProvider } from './components/Toast';
import ScrollToTop from './components/ScrollToTop';
import { ScrollProvider } from './context/ScrollContext';

// Import components
import Dashboard from './components/Dashboard';
import OrderForm from './components/OrderForm';
import OrderTimeline from './components/OrderTimeline';
import Login from './components/Login';
import ProductList from './components/ProductList';
import ProductDetail from './components/ProductDetail';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import MyOrders from './components/MyOrders';
import AddProduct from './components/AddProduct';

function Navigation() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { getCartTotal } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const cartCount = getCartTotal();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  // Helper function to check if a path is active
  const isActive = (path) => {
    if (path === '/products') {
      return location.pathname === '/' || location.pathname === '/products';
    }
    return location.pathname === path;
  };

  // Helper function to get nav link classes
  const getNavLinkClass = (path) => {
    return isActive(path)
      ? 'border-blue-600 text-blue-600 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium'
      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium';
  };

  // Mobile nav link classes
  const getMobileNavLinkClass = (path) => {
    return isActive(path)
      ? 'bg-blue-50 border-blue-600 text-blue-600 block pl-3 pr-4 py-2 border-l-4 text-base font-medium'
      : 'border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 block pl-3 pr-4 py-2 border-l-4 text-base font-medium';
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Store className="text-blue-600 mr-2" size={28} />
              <h1 className="text-xl sm:text-2xl font-bold text-blue-600">
                ShopHub
              </h1>
            </div>
            <div className="hidden md:ml-6 md:flex md:space-x-8">
              <Link
                to="/products"
                className={getNavLinkClass('/products')}
              >
                Products
              </Link>
              {isAuthenticated && !isAdmin && (
                <Link
                  to="/my-orders"
                  className={getNavLinkClass('/my-orders')}
                >
                  <Package size={16} className="mr-1" />
                  My Orders
                </Link>
              )}
              {isAuthenticated && isAdmin && (
                <>
                  <Link
                    to="/dashboard"
                    className={getNavLinkClass('/dashboard')}
                  >
                    <Package size={16} className="mr-1" />
                    Admin Dashboard
                  </Link>
                  <Link
                    to="/add-product"
                    className={getNavLinkClass('/add-product')}
                  >
                    <Store size={16} className="mr-1" />
                    Add Product
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            {isAuthenticated ? (
              <>
                {!isAdmin && (
                  <Link
                    to="/cart"
                    className={`relative ${
                      location.pathname === '/cart' || location.pathname === '/checkout'
                        ? 'text-blue-600'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <ShoppingCart size={24} />
                    {cartCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                )}
                <div className="hidden sm:flex items-center gap-2">
                  <User size={20} className="text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">
                    {user?.firstName}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="hidden sm:block text-gray-500 hover:text-gray-700"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
                {/* Mobile menu button */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden text-gray-500 hover:text-gray-700 p-2"
                  aria-label="Toggle menu"
                >
                  {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded-lg text-sm font-medium"
                >
                  Sign In
                </Link>
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden text-gray-500 hover:text-gray-700 p-2"
                  aria-label="Toggle menu"
                >
                  {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200">
          <div className="pt-2 pb-3 space-y-1">
            <Link
              to="/products"
              className={getMobileNavLinkClass('/products')}
              onClick={() => setMobileMenuOpen(false)}
            >
              Products
            </Link>
            {isAuthenticated && !isAdmin && (
              <Link
                to="/my-orders"
                className={getMobileNavLinkClass('/my-orders')}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Package size={16} className="inline mr-2" />
                My Orders
              </Link>
            )}
            {isAuthenticated && isAdmin && (
              <>
                <Link
                  to="/dashboard"
                  className={getMobileNavLinkClass('/dashboard')}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Package size={16} className="inline mr-2" />
                  Admin Dashboard
                </Link>
                <Link
                  to="/add-product"
                  className={getMobileNavLinkClass('/add-product')}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Store size={16} className="inline mr-2" />
                  Add Product
                </Link>
              </>
            )}
          </div>
          {isAuthenticated && (
            <div className="pt-4 pb-3 border-t border-gray-200">
              <div className="flex items-center px-4 mb-3">
                <User size={20} className="text-gray-600 mr-2" />
                <span className="text-sm font-medium text-gray-700">
                  {user?.firstName}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-base font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut size={16} className="inline mr-2" />
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

function AppContent() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<ProductList />} />
        <Route path="/products" element={<ProductList />} />
        <Route path="/product/:productId" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/login" element={<Login />} />
        <Route path="/my-orders" element={<MyOrders />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add-product" element={<AddProduct />} />
        <Route path="/create-order" element={<OrderForm />} />
        <Route path="/order/:orderId" element={<OrderTimeline />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <ScrollProvider>
            <ToastProvider>
              <AppContent />
            </ToastProvider>
          </ScrollProvider>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
