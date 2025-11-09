import { User } from '../models/User.js';
import { logger } from '../config/logger.js';

// Get user cart
export const getCart = async (req, res) => {
  try {
    const user = await User.findOne({ userId: req.user.userId });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user.cart || []);
  } catch (error) {
    logger.error('Error fetching cart:', error);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
};

// Add item to cart
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const user = await User.findOne({ userId: req.user.userId });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if item already in cart
    const existingItem = user.cart.find(item => item.productId === productId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      user.cart.push({ productId, quantity, addedAt: new Date() });
    }

    await user.save();

    logger.info(`Item added to cart: ${productId} for user ${user.userId}`);
    res.json(user.cart);
  } catch (error) {
    logger.error('Error adding to cart:', error);
    res.status(500).json({ error: 'Failed to add to cart' });
  }
};

// Update cart item quantity
export const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    const user = await User.findOne({ userId: req.user.userId });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const item = user.cart.find(item => item.productId === productId);
    
    if (!item) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    if (quantity <= 0) {
      user.cart = user.cart.filter(item => item.productId !== productId);
    } else {
      item.quantity = quantity;
    }

    await user.save();

    logger.info(`Cart updated for user: ${user.userId}`);
    res.json(user.cart);
  } catch (error) {
    logger.error('Error updating cart:', error);
    res.status(500).json({ error: 'Failed to update cart' });
  }
};

// Remove item from cart
export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const user = await User.findOne({ userId: req.user.userId });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.cart = user.cart.filter(item => item.productId !== productId);
    await user.save();

    logger.info(`Item removed from cart: ${productId} for user ${user.userId}`);
    res.json(user.cart);
  } catch (error) {
    logger.error('Error removing from cart:', error);
    res.status(500).json({ error: 'Failed to remove from cart' });
  }
};

// Clear cart
export const clearCart = async (req, res) => {
  try {
    const user = await User.findOne({ userId: req.user.userId });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.cart = [];
    await user.save();

    logger.info(`Cart cleared for user: ${user.userId}`);
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    logger.error('Error clearing cart:', error);
    res.status(500).json({ error: 'Failed to clear cart' });
  }
};

// Get wishlist
export const getWishlist = async (req, res) => {
  try {
    const user = await User.findOne({ userId: req.user.userId });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user.wishlist || []);
  } catch (error) {
    logger.error('Error fetching wishlist:', error);
    res.status(500).json({ error: 'Failed to fetch wishlist' });
  }
};

// Add to wishlist
export const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    const user = await User.findOne({ userId: req.user.userId });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.wishlist.includes(productId)) {
      user.wishlist.push(productId);
      await user.save();
    }

    logger.info(`Item added to wishlist: ${productId} for user ${user.userId}`);
    res.json(user.wishlist);
  } catch (error) {
    logger.error('Error adding to wishlist:', error);
    res.status(500).json({ error: 'Failed to add to wishlist' });
  }
};

// Remove from wishlist
export const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const user = await User.findOne({ userId: req.user.userId });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.wishlist = user.wishlist.filter(id => id !== productId);
    await user.save();

    logger.info(`Item removed from wishlist: ${productId} for user ${user.userId}`);
    res.json(user.wishlist);
  } catch (error) {
    logger.error('Error removing from wishlist:', error);
    res.status(500).json({ error: 'Failed to remove from wishlist' });
  }
};
