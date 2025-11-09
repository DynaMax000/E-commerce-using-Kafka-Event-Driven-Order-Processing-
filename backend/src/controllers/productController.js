import { Product } from '../models/Product.js';
import { logger } from '../config/logger.js';

// Get all products with filtering, sorting, pagination
export const getProducts = async (req, res) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      search,
      sort = '-createdAt',
      page = 1,
      limit = 12,
      featured
    } = req.query;

    const query = { isActive: true };

    // Category filter
    if (category) query.category = category;

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Search filter (case-insensitive partial match across key fields)
    if (search) {
      const trimmed = search.trim();
      if (trimmed.length > 0) {
        // For short queries (1-2 chars) avoid $text (which ignores very short terms)
        // Use regex on multiple fields for partial match.
        if (trimmed.length < 3) {
          const regex = new RegExp(trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
          query.$or = [
            { name: regex },
            { brand: regex },
            { category: regex },
            { tags: regex }
          ];
        } else {
          // Use text search plus fallback regex for wider coverage
          query.$text = { $search: trimmed };
        }
      }
    }

    // Featured filter
    if (featured === 'true') {
      query.isFeatured = true;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let productsQuery = Product.find(query);
    // If using $text search, enable relevance sorting when sort not explicitly set to something else
    if (query.$text && sort === '-createdAt') {
      productsQuery = productsQuery.sort({ score: { $meta: 'textScore' }, createdAt: -1 }).select({ score: { $meta: 'textScore' } });
    } else {
      productsQuery = productsQuery.sort(sort);
    }

    const [products, total] = await Promise.all([
      productsQuery.skip(skip).limit(parseInt(limit)),
      Product.countDocuments(query)
    ]);

    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    logger.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// Get single product
export const getProductById = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const product = await Product.findOne({ productId, isActive: true });
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    logger.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
};

// Create product (admin only)
export const createProduct = async (req, res) => {
  try {
    const productData = req.body;
    
    // Generate productId if not provided
    if (!productData.productId) {
      productData.productId = `PROD-${Date.now()}`;
    }

    const product = new Product(productData);
    await product.save();

    logger.info(`Product created: ${product.productId}`);
    res.status(201).json(product);
  } catch (error) {
    logger.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
};

// Update product (admin only)
export const updateProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const updates = req.body;

    const product = await Product.findOneAndUpdate(
      { productId },
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    logger.info(`Product updated: ${productId}`);
    res.json(product);
  } catch (error) {
    logger.error('Error updating product:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
};

// Update product stock
export const updateStock = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity, operation = 'set' } = req.body;

    const product = await Product.findOne({ productId });
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (operation === 'add') {
      product.stock += quantity;
    } else if (operation === 'subtract') {
      product.stock = Math.max(0, product.stock - quantity);
    } else {
      product.stock = quantity;
    }

    await product.save();

    logger.info(`Stock updated for ${productId}: ${product.stock}`);
    
    // Broadcast stock update to all connected WebSocket clients
    const { broadcastStockUpdate } = await import('../config/websocket.js');
    broadcastStockUpdate(productId, product.stock);
    
    res.json(product);
  } catch (error) {
    logger.error('Error updating stock:', error);
    res.status(500).json({ error: 'Failed to update stock' });
  }
};

// Get product categories
export const getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct('category', { isActive: true });
    res.json(categories);
  } catch (error) {
    logger.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

// Get featured products
export const getFeaturedProducts = async (req, res) => {
  try {
    const { limit = 8 } = req.query;

    const products = await Product.find({ 
      isActive: true, 
      isFeatured: true 
    })
      .sort('-createdAt')
      .limit(parseInt(limit));

    res.json(products);
  } catch (error) {
    logger.error('Error fetching featured products:', error);
    res.status(500).json({ error: 'Failed to fetch featured products' });
  }
};
