import { useState, useEffect, useLayoutEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, Star, ShoppingCart, X } from 'lucide-react';
import { useToast } from './Toast';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { wsClient } from '../services/websocket';
// Scroll restoration intentionally disabled per latest requirement (always start at top)

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    search: '',
    sort: '-createdAt'
  });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 1000]);

  const { addToCart } = useCart();
  const { isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  // Always start at top: no scroll restoration state required

  // Always scroll to top before initial paint (covers back navigation and reload)
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [filters, page]);

  // WebSocket real-time stock updates
  useEffect(() => {
    // Connect to WebSocket
    if (!wsClient.isConnected()) {
      wsClient.connect();
    }

    // Listen for stock updates
    const handleStockUpdate = (data) => {
      if (data.type === 'stock-update') {
        setProducts((prevProducts) =>
          prevProducts.map((product) =>
            product.productId === data.productId
              ? { ...product, stock: data.stock }
              : product
          )
        );
      }
    };

    wsClient.on('stock-update', handleStockUpdate);

    return () => {
      wsClient.off('stock-update', handleStockUpdate);
    };
  }, []);


  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        ...filters,
        page,
        limit: 12
      });
      
      // Remove empty filters
      Object.keys(filters).forEach(key => {
        if (!filters[key]) params.delete(key);
      });

      const response = await axios.get(`http://localhost:5000/api/products?${params}`);
      setProducts(response.data.products);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/products/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleAddToCart = async (productId, e) => {
    e.preventDefault();
    const result = await addToCart(productId, 1);
    if (result.success) {
      showToast({ message: 'Added to cart', type: 'success' });
    } else {
      showToast({ message: result.error || 'Failed to add to cart', type: 'error', duration: 4000 });
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPage(1);
  };

  const handlePriceRangeChange = (index, value) => {
    const newRange = [...priceRange];
    newRange[index] = parseInt(value);
    setPriceRange(newRange);
    
    // Update filters with debounce effect
    setFilters({ 
      ...filters, 
      minPrice: newRange[0].toString(), 
      maxPrice: newRange[1].toString() 
    });
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      minPrice: '',
      maxPrice: '',
      search: '',
      sort: '-createdAt'
    });
    setPriceRange([0, 1000]);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50">
  {/* Hero Section */}
  <div id="products-hero" className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4 tracking-tight">
            Welcome to ShopHub
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-2xl">
            Discover amazing products at unbeatable prices
          </p>
          
          {/* Hero Search Bar */}
          <div className="max-w-3xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={24} />
              <input
                type="text"
                placeholder="Search for products..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    handleFilterChange('search', '');
                  }
                }}
                className="w-full pl-14 pr-4 py-4 text-lg border-0 rounded-xl shadow-2xl focus:ring-4 focus:ring-blue-300 focus:outline-none text-gray-900"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mobile Filter Button & Sort */}
        <div className="flex items-center justify-between mb-6 lg:hidden">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-5 py-3 rounded-lg shadow-md hover:shadow-lg transition-all font-semibold"
          >
            <Filter size={20} />
            <span>Filters</span>
          </button>
          
          <select
            value={filters.sort}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
            className="px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 font-medium hover:border-blue-400 transition-colors"
          >
            <option value="-createdAt">Newest First</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="-rating.average">Top Rated</option>
            <option value="name">Name: A-Z</option>
          </select>
        </div>

        <div className="flex gap-6">
          {/* Sidebar Filters */}
          <aside
            className={`${
              showFilters ? 'fixed inset-0 z-50 bg-black bg-opacity-50' : 'hidden'
            } lg:block lg:relative lg:bg-transparent`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowFilters(false);
            }}
          >
            <div
              className={`${
                showFilters ? 'fixed left-0 top-0 bottom-0 w-80 animate-slide-in' : 'relative w-72'
              } bg-white rounded-xl shadow-md border border-gray-200 p-5 overflow-y-auto scrollbar-none lg:sticky lg:top-6`}
              style={{ maxHeight: 'calc(100vh - 2rem)' }}
            >
              {/* Sidebar Header */}
              <div className="flex items-center justify-between mb-5 pb-3 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <Filter className="text-gray-700" size={18} />
                  <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="hidden lg:inline text-sm text-gray-600 hover:text-blue-600"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Close"
                  >
                    <X size={18} className="text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Category Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-900 mb-3">
                  Category
                </label>
                <div className="space-y-1.5">
                  <label className="flex items-center p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                    <input
                      type="radio"
                      name="category"
                      value=""
                      checked={filters.category === ''}
                      onChange={(e) => handleFilterChange('category', e.target.value)}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-3 text-sm text-gray-700">
                      All Categories
                    </span>
                  </label>
                  {categories.map((cat) => (
                    <label key={cat} className="flex items-center p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                      <input
                        type="radio"
                        name="category"
                        value={cat}
                        checked={filters.category === cat}
                        onChange={(e) => handleFilterChange('category', e.target.value)}
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-3 text-sm text-gray-700">
                        {cat}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range Filter */}
              <div className="mb-6 pb-6 border-b border-gray-200">
                <label className="block text-sm font-medium text-gray-900 mb-4">
                  Price range
                </label>
                <div className="space-y-4">
                  {/* Min */}
                  <div>
                    <div className="flex items-center justify-between mb-2 text-xs text-gray-600">
                      <span>Min</span>
                      <span className="font-medium text-gray-800">${priceRange[0]}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      step="10"
                      value={priceRange[0]}
                      onChange={(e) => handlePriceRangeChange(0, e.target.value)}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                  {/* Max */}
                  <div>
                    <div className="flex items-center justify-between mb-2 text-xs text-gray-600">
                      <span>Max</span>
                      <span className="font-medium text-gray-800">${priceRange[1]}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      step="10"
                      value={priceRange[1]}
                      onChange={(e) => handlePriceRangeChange(1, e.target.value)}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                </div>
              </div>

              {/* Sort (Desktop Only) */}
              <div className="hidden lg:block">
                <label className="block text-sm font-medium text-gray-900 mb-3">
                  Sort by
                </label>
                <select
                  value={filters.sort}
                  onChange={(e) => handleFilterChange('sort', e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                >
                  <option value="-createdAt">Newest First</option>
                  <option value="price">Price: Low to High</option>
                  <option value="-price">Price: High to Low</option>
                  <option value="-rating.average">Top Rated</option>
                  <option value="name">Name: A-Z</option>
                </select>
              </div>
              {/* Subtle reset for mobile */}
              <button
                type="button"
                onClick={clearFilters}
                className="lg:hidden mt-4 text-sm text-gray-600 hover:text-blue-600"
              >
                Reset filters
              </button>
            </div>
          </aside>

          {/* Products Grid */}
          <main className="flex-1">
            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
                <p className="mt-4 text-gray-600">Loading products...</p>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-gray-400 mb-4">
                  <ShoppingCart size={64} className="mx-auto" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your filters or search terms</p>
                <button
                  onClick={clearFilters}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {products.map((product) => (
                    <Link
                      key={product.productId}
                      to={`/product/${product.productId}`}
                      // No scroll preservation on navigation per requirement
                      className="group bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-2xl hover:border-blue-300 transition-all duration-300 transform hover:-translate-y-1"
                    >
                      <div className="relative h-56 bg-gray-100 overflow-hidden">
                        <img
                          src={product.images[0] || 'https://via.placeholder.com/400'}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        {product.isFeatured && (
                          <span className="absolute top-3 left-3 bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                            ⭐ Featured
                          </span>
                        )}
                        {product.stock === 0 && (
                          <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                            <span className="text-white font-bold text-lg">Out of Stock</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="p-5">
                        <div className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-2">
                          {product.category}
                        </div>
                        <h3 className="font-bold text-lg mb-2 line-clamp-2 text-gray-900 group-hover:text-blue-600 transition-colors">
                          {product.name}
                        </h3>
                        
                        <div className="flex items-center gap-2 mb-3">
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i}
                                size={14}
                                className={i < Math.round(product.rating.average) ? "text-yellow-400 fill-current" : "text-gray-300"}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-600">
                            {product.rating.average.toFixed(1)} ({product.rating.count})
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                          <div>
                            <span className="text-2xl font-extrabold text-gray-900">
                              ${product.price.toFixed(2)}
                            </span>
                            <div className="text-xs mt-1">
                              {product.stock > 0 ? (
                                <span className="text-green-600 font-medium">
                                  ✓ In Stock ({product.stock})
                                </span>
                              ) : (
                                <span className="text-red-600 font-medium">✗ Out of Stock</span>
                              )}
                            </div>
                          </div>
                          {!isAdmin && product.stock > 0 && (
                            <button
                              onClick={(e) => handleAddToCart(product.productId, e)}
                              className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl transition-all shadow-md hover:shadow-xl transform hover:scale-105"
                              title="Add to Cart"
                            >
                              <ShoppingCart size={20} />
                            </button>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="flex items-center justify-center gap-3 mt-12">
                    <button
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                      className="px-5 py-2.5 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white transition-all"
                    >
                      ← Previous
                    </button>
                    
                    <div className="flex items-center gap-2">
                      {[...Array(pagination.pages)].map((_, i) => {
                        const pageNum = i + 1;
                        if (
                          pageNum === 1 ||
                          pageNum === pagination.pages ||
                          (pageNum >= page - 1 && pageNum <= page + 1)
                        ) {
                          return (
                            <button
                              key={pageNum}
                              onClick={() => setPage(pageNum)}
                              className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                                page === pageNum
                                  ? 'bg-blue-600 text-white shadow-lg'
                                  : 'border-2 border-gray-300 text-gray-700 hover:border-blue-400 hover:text-blue-600'
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        } else if (pageNum === page - 2 || pageNum === page + 2) {
                          return <span key={pageNum} className="text-gray-400">...</span>;
                        }
                        return null;
                      })}
                    </div>
                    
                    <button
                      onClick={() => setPage(page + 1)}
                      disabled={page === pagination.pages}
                      className="px-5 py-2.5 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white transition-all"
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
