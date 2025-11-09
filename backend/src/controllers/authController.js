import { User } from '../models/User.js';
import jwt from 'jsonwebtoken';
import { logger } from '../config/logger.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRE = '7d';

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRE });
};

// Register new user
export const register = async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Create user
    const userId = `USER-${Date.now()}`;
    const user = new User({
      userId,
      email,
      password,
      firstName,
      lastName,
      phone
    });

    await user.save();

    // Generate token
    const token = generateToken(user.userId);

    logger.info(`User registered: ${user.userId}`);
    res.status(201).json({
      token,
      user: user.toJSON()
    });
  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

// Login user
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email, isActive: true });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user.userId);

    logger.info(`User logged in: ${user.userId}`);
    res.json({
      token,
      user: user.toJSON()
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

// Get current user profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findOne({ userId: req.user.userId });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user.toJSON());
  } catch (error) {
    logger.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

// Update user profile
export const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, avatar } = req.body;

    const user = await User.findOneAndUpdate(
      { userId: req.user.userId },
      { firstName, lastName, phone, avatar, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    logger.info(`Profile updated: ${user.userId}`);
    res.json(user.toJSON());
  } catch (error) {
    logger.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// Add address
export const addAddress = async (req, res) => {
  try {
    const addressData = req.body;
    addressData.addressId = `ADDR-${Date.now()}`;

    const user = await User.findOne({ userId: req.user.userId });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // If this is the first address or marked as default, make it default
    if (user.addresses.length === 0 || addressData.isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
      addressData.isDefault = true;
    }

    user.addresses.push(addressData);
    await user.save();

    logger.info(`Address added for user: ${user.userId}`);
    res.status(201).json(user.toJSON());
  } catch (error) {
    logger.error('Error adding address:', error);
    res.status(500).json({ error: 'Failed to add address' });
  }
};

// Update address
export const updateAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const updates = req.body;

    const user = await User.findOne({ userId: req.user.userId });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const address = user.addresses.find(addr => addr.addressId === addressId);
    
    if (!address) {
      return res.status(404).json({ error: 'Address not found' });
    }

    // If marking as default, unset other defaults
    if (updates.isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    Object.assign(address, updates);
    await user.save();

    logger.info(`Address updated for user: ${user.userId}`);
    res.json(user.toJSON());
  } catch (error) {
    logger.error('Error updating address:', error);
    res.status(500).json({ error: 'Failed to update address' });
  }
};

// Delete address
export const deleteAddress = async (req, res) => {
  try {
    const { addressId } = req.params;

    const user = await User.findOne({ userId: req.user.userId });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.addresses = user.addresses.filter(addr => addr.addressId !== addressId);
    await user.save();

    logger.info(`Address deleted for user: ${user.userId}`);
    res.json(user.toJSON());
  } catch (error) {
    logger.error('Error deleting address:', error);
    res.status(500).json({ error: 'Failed to delete address' });
  }
};
