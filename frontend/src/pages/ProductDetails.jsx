import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Plus, Minus, ChevronLeft, Truck, ShieldCheck, RefreshCw, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
      } catch (err) {
        toast.error('Product not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          <Skeleton height={450} className="rounded-2xl" />
          <div className="space-y-6">
            <Skeleton width={80} height={24} />
            <Skeleton width="80%" height={40} />
            <Skeleton width={120} height={32} />
            <Skeleton count={3} />
            <Skeleton height={48} />
            <Skeleton height={52} />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 mb-8 transition-colors text-sm font-medium"
      >
        <ChevronLeft size={18} />
        Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Product Image */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 aspect-square"
        >
          <img
            src={product.image.startsWith('http') ? product.image : `http://localhost:5001${product.image}`}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Product Info */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div>
            {product.categoryId && (
              <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 px-2.5 py-1 rounded-md uppercase tracking-wide">
                {product.categoryId.name}
              </span>
            )}
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mt-3">
              {product.name}
            </h1>
          </div>

          <div className="text-3xl font-bold text-primary-600">
            ${product.price.toFixed(2)}
          </div>

          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-base">
            {product.description}
          </p>

          {/* Features */}
          <div className="grid grid-cols-3 gap-4 py-4 border-y border-gray-100 dark:border-gray-800">
            <div className="flex flex-col items-center text-center gap-2">
              <Truck size={20} className="text-primary-600" />
              <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">Fast Delivery</span>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <ShieldCheck size={20} className="text-primary-600" />
              <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">Quality</span>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <RefreshCw size={20} className="text-primary-600" />
              <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">Easy Returns</span>
            </div>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Quantity:</span>
              <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-400"
                >
                  <Minus size={16} />
                </button>
                <span className="w-10 text-center font-semibold text-gray-900 dark:text-white">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-400"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {isAdmin ? (
              <div className="w-full px-5 py-3.5 bg-gray-800 text-gray-500 rounded-xl font-semibold flex items-center justify-center gap-2 border border-gray-700 cursor-not-allowed">
                <Shield size={20} />
                Admin — View Only
              </div>
            ) : (
              <button
                onClick={() => addToCart(product, quantity)}
                className="w-full btn-primary flex items-center justify-center gap-2"
              >
                <ShoppingCart size={20} />
                Add to Cart — ${(product.price * quantity).toFixed(2)}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProductDetails;
