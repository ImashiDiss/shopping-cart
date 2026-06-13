import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, AlertTriangle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Cart = () => {
  const { user } = useAuth();
  const { cartItems, updateQuantity, removeFromCart, cartTotal, stockMap } = useCart();
  const navigate = useNavigate();

  if (user?.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const hasOutOfStockItem = cartItems.some(item => stockMap[item._id] === 0);

  if (cartItems.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <ShoppingBag size={56} className="text-primary-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Your cart is empty</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm">
          Looks like you haven't added anything to your cart yet.
        </p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2">
          Start Shopping
          <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-8">
        Shopping Cart{' '}
        <span className="text-lg font-normal text-gray-500 dark:text-gray-400">
          ({cartItems.reduce((acc, item) => acc + item.quantity, 0)} items)
        </span>
      </h1>

      {hasOutOfStockItem && (
        <div className="mb-6 flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-sm font-medium">
          <AlertCircle size={18} />
          Some items in your cart are out of stock. Please remove them to proceed.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {cartItems.map((item) => {
              const stock = stockMap[item._id];
              const isOutOfStock = stock === 0;
              const atMaxStock = stock !== undefined && item.quantity >= stock;

              return (
                <motion.div
                  key={item._id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                  className={`bg-white dark:bg-gray-900 rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 ${
                    isOutOfStock
                      ? 'border-red-200 dark:border-red-900/50 opacity-60'
                      : 'border-gray-100 dark:border-gray-800'
                  }`}
                >
                  <Link
                    to={`/product/${item._id}`}
                    className="shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800"
                  >
                    <img
                      src={item.image.startsWith('http') ? item.image : `http://localhost:5001${item.image}`}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${item._id}`}>
                      <h3 className="font-semibold text-gray-900 dark:text-white truncate hover:text-primary-600 transition-colors">
                        {item.name}
                      </h3>
                    </Link>
                    {item.categoryId && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                        {item.categoryId.name}
                      </p>
                    )}
                    <p className="text-sm font-medium text-primary-600 mt-1">
                      ${item.price.toFixed(2)} each
                    </p>
                    {isOutOfStock && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full mt-1.5">
                        <AlertCircle size={12} />
                        Out of Stock
                      </span>
                    )}
                    {atMaxStock && !isOutOfStock && (
                      <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1">
                        <AlertTriangle size={12} />
                        Only {stock} available
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="p-1.5 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-8 text-center font-semibold text-sm text-gray-900 dark:text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        disabled={isOutOfStock || atMaxStock}
                        className="p-1.5 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed"
                        title={atMaxStock ? `Only ${stock} available` : ''}
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <div className="text-right min-w-[70px]">
                      <p className="font-bold text-gray-900 dark:text-white">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>

                    <button
                      onClick={() => removeFromCart(item._id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors shrink-0"
                      aria-label="Remove item"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 sticky top-24">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Order Summary</h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Shipping</span>
                <span className="text-primary-600 font-medium">Free</span>
              </div>
              <div className="border-t border-gray-100 dark:border-gray-800 pt-3 flex justify-between font-bold text-gray-900 dark:text-white">
                <span>Total</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              disabled={hasOutOfStockItem}
              className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Proceed to Checkout
              <ArrowRight size={18} />
            </button>

            {hasOutOfStockItem && (
              <p className="text-xs text-red-500 text-center mt-2">
                Remove out-of-stock items to checkout
              </p>
            )}

            <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
              <Link to="/" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                ← Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
