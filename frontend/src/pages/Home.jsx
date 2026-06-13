import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import { Filter, Search, ShoppingBag, Truck, ShieldCheck, LayoutDashboard } from 'lucide-react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('');
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const keyword = queryParams.get('keyword') || '';

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/categories');
        setCategories(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await api.get(
          `/products?keyword=${keyword}&category=${activeCategory}`
        );
        setProducts(data.products || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [keyword, activeCategory]);

  return (
    <div>
      {/* Hero Section */}
      {!keyword && !activeCategory && (
        <section className="bg-gradient-to-br from-primary-50 to-primary-100/50 dark:from-gray-900 dark:to-gray-950 border-b border-gray-100 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
              <div className="animate-slide-up">
                <span className="inline-flex items-center gap-2 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
                  <ShoppingBag size={16} />
                  Fresh Groceries Delivered
                </span>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 dark:text-white leading-tight">
                  Fresh food,{' '}
                  <span className="text-primary-600">delivered</span>{' '}
                  to your door
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400 mt-6 max-w-lg">
                  Shop the freshest produce, quality meats, and everyday essentials. Fast delivery, great prices.
                </p>
                <div className="flex flex-wrap gap-4 mt-8">
                  {user?.role === 'admin' ? (
                    <button onClick={() => navigate('/admin/dashboard')} className="btn-primary inline-flex items-center gap-2">
                      <LayoutDashboard size={18} />
                      Go to Admin Dashboard
                    </button>
                  ) : (
                    <a href="#products" className="btn-primary">Shop Now</a>
                  )}
                </div>
                <div className="flex flex-wrap gap-6 mt-10 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-2">
                    <Truck size={18} className="text-primary-600" />
                    Free delivery over $50
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={18} className="text-primary-600" />
                    Quality guaranteed
                  </div>
                </div>
              </div>
              <div className="hidden lg:flex justify-center">
                <img
                  src="https://i0.wp.com/bwretailworld.com/wp-content/uploads/2024/02/Untitled-design-2024-02-08T205854.143.png?resize=1280%2C700&ssl=1"
                  alt="Fresh groceries"
                  className="w-full max-w-lg object-contain animate-fade-in"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <div id="products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-xl border border-red-200 dark:border-red-900">
            <strong>Error:</strong> {error}. Please check if the backend server is running.
          </div>
        )}

        {keyword && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Search results for{' '}
              <span className="text-primary-600">"{keyword}"</span>
            </h2>
          </div>
        )}

        <div className="flex lg:hidden mb-6">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            <Filter size={18} />
            Filters
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className={`lg:w-64 shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 sticky top-24">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide mb-4 flex items-center gap-2">
                <Filter size={16} />
                Categories
              </h3>
              <div className="space-y-1">
                <button
                  onClick={() => { setActiveCategory(''); setShowFilters(false); }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeCategory === ''
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  All Products
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => { setActiveCategory(cat._id); setShowFilters(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeCategory === cat._id
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
              {loading
                ? Array(6)
                    .fill(0)
                    .map((_, i) => (
                      <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
                        <Skeleton height={250} />
                        <div className="p-4 space-y-3">
                          <Skeleton width={60} height={16} />
                          <Skeleton />
                          <Skeleton width="80%" />
                          <div className="flex justify-between pt-4">
                            <Skeleton width={60} height={24} />
                            <Skeleton width={70} height={32} />
                          </div>
                        </div>
                      </div>
                    ))
                : products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
            </div>

            {!loading && products.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <Search size={48} className="text-primary-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No products found</h3>
                <p className="text-gray-500 dark:text-gray-400">Try adjusting your filters or search terms.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
