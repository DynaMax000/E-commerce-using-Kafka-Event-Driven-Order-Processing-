import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Product } from './models/Product.js';
import { User } from './models/User.js';
import { logger } from './config/logger.js';

dotenv.config();

const sampleProducts = [
  {
    productId: 'PROD-1001',
    name: 'Wireless Bluetooth Headphones',
    description: 'Premium noise-cancelling wireless headphones with 30-hour battery life',
    price: 199.99,
    category: 'Electronics',
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800'],
    stock: 50,
    sku: 'WBH-001',
    brand: 'AudioTech',
    rating: { average: 4.5, count: 128 },
    tags: ['wireless', 'bluetooth', 'noise-cancelling'],
    isFeatured: true
  },
  {
    productId: 'PROD-1002',
    name: 'Smart Watch Series 5',
    description: 'Fitness tracker with heart rate monitor and GPS',
    price: 299.99,
    category: 'Electronics',
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800'],
    stock: 75,
    sku: 'SW-005',
    brand: 'TechFit',
    rating: { average: 4.7, count: 256 },
    tags: ['smartwatch', 'fitness', 'gps'],
    isFeatured: true
  },
  {
    productId: 'PROD-1003',
    name: 'Organic Cotton T-Shirt',
    description: 'Comfortable and sustainable organic cotton t-shirt',
    price: 29.99,
    category: 'Clothing',
    images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800'],
    stock: 200,
    sku: 'TS-101',
    brand: 'EcoWear',
    rating: { average: 4.3, count: 89 },
    tags: ['organic', 'cotton', 'sustainable'],
    isFeatured: false
  },
  {
    productId: 'PROD-1004',
    name: 'Running Shoes Pro',
    description: 'Professional running shoes with advanced cushioning',
    price: 149.99,
    category: 'Sports',
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800'],
    stock: 120,
    sku: 'RS-PRO-001',
    brand: 'RunFast',
    rating: { average: 4.8, count: 342 },
    tags: ['running', 'athletic', 'cushioned'],
    isFeatured: true
  },
  {
    productId: 'PROD-1005',
    name: 'Mechanical Keyboard RGB',
    description: 'Gaming mechanical keyboard with RGB backlighting',
    price: 129.99,
    category: 'Electronics',
    images: ['https://images.unsplash.com/photo-1595225476474-87563907a212?w=800'],
    stock: 85,
    sku: 'KB-RGB-001',
    brand: 'GameGear',
    rating: { average: 4.6, count: 178 },
    tags: ['gaming', 'mechanical', 'rgb'],
    isFeatured: false
  },
  {
    productId: 'PROD-1006',
    name: 'Laptop Backpack',
    description: 'Water-resistant laptop backpack with multiple compartments',
    price: 79.99,
    category: 'Other',
    images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800'],
    stock: 150,
    sku: 'BP-LAPTOP-001',
    brand: 'TravelPro',
    rating: { average: 4.4, count: 95 },
    tags: ['backpack', 'laptop', 'travel'],
    isFeatured: false
  },
  {
    productId: 'PROD-1007',
    name: 'Coffee Maker Deluxe',
    description: 'Programmable coffee maker with thermal carafe',
    price: 89.99,
    category: 'Home & Garden',
    images: ['https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800'],
    stock: 65,
    sku: 'CM-DLX-001',
    brand: 'BrewMaster',
    rating: { average: 4.2, count: 156 },
    tags: ['coffee', 'kitchen', 'programmable'],
    isFeatured: false
  },
  {
    productId: 'PROD-1008',
    name: 'Yoga Mat Premium',
    description: 'Extra thick yoga mat with carry strap',
    price: 49.99,
    category: 'Sports',
    images: ['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800'],
    stock: 180,
    sku: 'YM-PREM-001',
    brand: 'ZenFit',
    rating: { average: 4.5, count: 203 },
    tags: ['yoga', 'fitness', 'mat'],
    isFeatured: true
  },
  {
    productId: 'PROD-1009',
    name: 'Cookbook: Healthy Recipes',
    description: 'Collection of 200+ healthy and delicious recipes',
    price: 24.99,
    category: 'Books',
    images: ['https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800'],
    stock: 90,
    sku: 'BK-COOK-001',
    brand: 'HealthyEats',
    rating: { average: 4.7, count: 412 },
    tags: ['cookbook', 'healthy', 'recipes'],
    isFeatured: false
  },
  {
    productId: 'PROD-1010',
    name: 'Indoor Plant Collection',
    description: 'Set of 3 easy-care indoor plants with pots',
    price: 59.99,
    category: 'Home & Garden',
    images: ['https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800'],
    stock: 45,
    sku: 'PL-IND-SET',
    brand: 'GreenThumb',
    rating: { average: 4.6, count: 78 },
    tags: ['plants', 'indoor', 'decor'],
    isFeatured: false
  },
  {
    productId: 'PROD-1011',
    name: 'Wireless Mouse Ergonomic',
    description: 'Ergonomic wireless mouse with precision tracking',
    price: 39.99,
    category: 'Electronics',
    images: ['https://images.unsplash.com/photo-1527814050087-3793815479db?w=800'],
    stock: 160,
    sku: 'MS-ERG-001',
    brand: 'TechComfort',
    rating: { average: 4.4, count: 134 },
    tags: ['mouse', 'wireless', 'ergonomic'],
    isFeatured: false
  },
  {
    productId: 'PROD-1012',
    name: 'Portable Charger 20000mAh',
    description: 'High-capacity portable charger with fast charging',
    price: 49.99,
    category: 'Electronics',
    images: ['https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800'],
    stock: 110,
    sku: 'PC-20K-001',
    brand: 'PowerBank',
    rating: { average: 4.5, count: 267 },
    tags: ['charger', 'portable', 'fast-charging'],
    isFeatured: true
  }
];

const sampleUsers = [
  {
    userId: 'USER-ADMIN',
    email: 'admin@ecommerce.com',
    password: 'admin123',
    firstName: 'Admin',
    lastName: 'User',
    phone: '+1234567890',
    role: 'admin',
    addresses: [{
      addressId: 'ADDR-ADMIN-1',
      type: 'work',
      street: '123 Admin Street',
      city: 'Tech City',
      state: 'CA',
      zipCode: '12345',
      country: 'USA',
      isDefault: true
    }]
  },
  {
    userId: 'USER-DEMO',
    email: 'demo@example.com',
    password: 'demo123',
    firstName: 'Demo',
    lastName: 'Customer',
    phone: '+1987654321',
    role: 'customer',
    addresses: [{
      addressId: 'ADDR-DEMO-1',
      type: 'home',
      street: '456 Customer Lane',
      city: 'Shopping City',
      state: 'NY',
      zipCode: '67890',
      country: 'USA',
      isDefault: true
    }]
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/event-driven-orders');
    logger.info('Connected to MongoDB');

    // Clear existing data
    await Product.deleteMany({});
    await User.deleteMany({});
    logger.info('Cleared existing data');

    // Insert products
    const products = await Product.insertMany(sampleProducts);
    logger.info(`Inserted ${products.length} products`);

    // Insert users one by one to trigger password hashing
    const users = [];
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save(); // This triggers the pre-save hook for password hashing
      users.push(user);
    }
    logger.info(`Inserted ${users.length} users`);

    console.log('\n✅ Database seeded successfully!');
    console.log(`\n📦 ${products.length} products added`);
    console.log(`👥 ${users.length} users added\n`);
    console.log('Login credentials:');
    console.log('Admin: admin@ecommerce.com / admin123');
    console.log('Customer: demo@example.com / demo123\n');

    process.exit(0);
  } catch (error) {
    logger.error('Seeding error:', error);
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
