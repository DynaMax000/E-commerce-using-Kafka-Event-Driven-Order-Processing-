import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      // Load cart from localStorage for non-authenticated users
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
    }
  }, [isAuthenticated]);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/cart', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setCart(response.data);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
      console.error('Error details:', error.response?.data);
      // If unauthorized, use local storage cart
      if (error.response?.status === 401 || error.response?.status === 403) {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          setCart(JSON.parse(savedCart));
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    if (isAuthenticated) {
      try {
        const response = await axios.post('http://localhost:5000/api/cart', {
          productId,
          quantity
        }, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        setCart(response.data);
        return { success: true };
      } catch (error) {
        console.error('Failed to add to cart:', error.response?.data);
        return { 
          success: false, 
          error: error.response?.data?.error || 'Failed to add to cart' 
        };
      }
    } else {
      // Handle local cart for non-authenticated users
      const existingItem = cart.find(item => item.productId === productId);
      let newCart;
      
      if (existingItem) {
        newCart = cart.map(item =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        newCart = [...cart, { productId, quantity, addedAt: new Date() }];
      }
      
      setCart(newCart);
      localStorage.setItem('cart', JSON.stringify(newCart));
      return { success: true };
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (isAuthenticated) {
      try {
        const response = await axios.put(`http://localhost:5000/api/cart/${productId}`, {
          quantity
        });
        setCart(response.data);
        return { success: true };
      } catch (error) {
        return { 
          success: false, 
          error: error.response?.data?.error || 'Failed to update cart' 
        };
      }
    } else {
      const newCart = cart.map(item =>
        item.productId === productId ? { ...item, quantity } : item
      ).filter(item => item.quantity > 0);
      
      setCart(newCart);
      localStorage.setItem('cart', JSON.stringify(newCart));
      return { success: true };
    }
  };

  const removeFromCart = async (productId) => {
    if (isAuthenticated) {
      try {
        const response = await axios.delete(`http://localhost:5000/api/cart/${productId}`);
        setCart(response.data);
        return { success: true };
      } catch (error) {
        return { 
          success: false, 
          error: error.response?.data?.error || 'Failed to remove from cart' 
        };
      }
    } else {
      const newCart = cart.filter(item => item.productId !== productId);
      setCart(newCart);
      localStorage.setItem('cart', JSON.stringify(newCart));
      return { success: true };
    }
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      try {
        await axios.delete('http://localhost:5000/api/cart');
        setCart([]);
        return { success: true };
      } catch (error) {
        return { 
          success: false, 
          error: error.response?.data?.error || 'Failed to clear cart' 
        };
      }
    } else {
      setCart([]);
      localStorage.removeItem('cart');
      return { success: true };
    }
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const value = {
    cart,
    loading,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartTotal,
    refreshCart: fetchCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};
