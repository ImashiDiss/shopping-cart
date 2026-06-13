import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 hover:shadow-xl hover:shadow-gray-200/50 dark:hover:shadow-none transition-all duration-300"
    >
      <Link to={`/product/${product._id}`} className="block relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={product.image.startsWith('http') ? product.image : `http://localhost:5001${product.image}`}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {product.featured && (
          <span className="absolute top-3 left-3 bg-primary-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wide">
            Featured
          </span>
        )}
      </Link>

      <div className="p-3">
        {product.categoryId && (
          <span className="text-[10px] font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 px-2 py-0.5 rounded-md uppercase tracking-wide">
            {product.categoryId.name}
          </span>
        )}

        <Link to={`/product/${product._id}`}>
          <h3 className="font-semibold text-gray-900 dark:text-white mt-1.5 line-clamp-1 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="text-gray-500 dark:text-gray-400 text-xs mt-0.5 line-clamp-1 leading-relaxed">
          {product.description}
        </p>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            ${product.price.toFixed(2)}
          </span>
          {isAdmin ? (
            <span className="flex items-center gap-1.5 px-3 py-2 bg-gray-800 text-gray-500 rounded-lg text-sm font-semibold cursor-not-allowed border border-gray-700">
              Admin
            </span>
          ) : (
            <button
              onClick={(e) => {
                e.preventDefault();
                addToCart(product);
              }}
              className="flex items-center gap-1.5 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-semibold transition-colors active:scale-95"
            >
              <Plus size={16} />
              Add
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
