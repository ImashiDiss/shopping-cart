import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { Package, MapPin, CreditCard, ChevronLeft, CheckCircle, User as UserIcon, Loader2, AlertCircle, AlertTriangle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const Checkout = () => {
  const { cartItems, cartTotal, clearCart, refreshStock } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ordering, setOrdering] = useState(false);
  const [stockIssues, setStockIssues] = useState([]);
  const [checkingStock, setCheckingStock] = useState(true);

  if (user?.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  // Phase 1: Pre-check stock on page load
  useEffect(() => {
    const checkAllStock = async () => {
      setCheckingStock(true);
      try {
        const stockData = await refreshStock();
        if (!stockData) return;
        const issues = [];
        for (const item of cartItems) {
          const stock = stockData[item._id];
          if (stock === 0) {
            issues.push({ ...item, issue: 'out', stock: 0 });
          } else if (stock !== undefined && item.quantity > stock) {
            issues.push({ ...item, issue: 'insufficient', stock });
          }
        }
        setStockIssues(issues);
      } catch {
        // silently fail — will re-check at place order
      } finally {
        setCheckingStock(false);
      }
    };
    if (cartItems.length > 0) {
      checkAllStock();
    } else {
      setCheckingStock(false);
    }
  }, []);

  const handlePlaceOrder = async () => {
    setOrdering(true);

    // Phase 2: Re-check stock before placing order
    try {
      const { data: stockResults } = await api.post('/products/check-stock', {
        items: cartItems.map(item => ({ productId: item._id, quantity: item.quantity })),
      });

      const blocked = stockResults.filter(r => !r.available);
      if (blocked.length > 0) {
        const names = blocked.map(r => `"${r.name}"`).join(', ');
        toast.error(`Some items are out of stock. Please update your cart: ${names}`);
        setOrdering(false);
        return;
      }

      const items = cartItems.map((item) => ({
        productId: item._id,
        quantity: item.quantity,
      }));
      const { data: order } = await api.post('/orders', { items });
      toast.success('Order placed successfully!');
      clearCart();
      navigate('/order-success', { state: { order } });
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to place order';
      toast.error(message);
    } finally {
      setOrdering(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <Package size={56} className="text-primary-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No items to checkout</h2>
        <Link to="/" className="text-primary-600 hover:text-primary-700 font-semibold">
          Return to shop →
        </Link>
      </div>
    );
  }

  const canPlaceOrder = !checkingStock && stockIssues.length === 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 hover:text-primary-600 mb-8 transition-colors text-sm font-medium"
      >
        <ChevronLeft size={18} />
        Back to Cart
      </button>

      {/* Stock warnings */}
      {stockIssues.length > 0 && (
        <div className="mb-8 space-y-3">
          <div className="flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
            <AlertCircle size={20} className="text-red-500 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                Some items have stock issues
              </p>
              <p className="text-xs text-red-600 dark:text-red-400 mt-0.5">
                Please go back to your cart and update quantities before placing your order.
              </p>
            </div>
          </div>
          {stockIssues.map((item) => (
            <div key={item._id} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-900 rounded-xl border border-red-100 dark:border-red-900/30">
              <img
                src={item.image.startsWith('http') ? item.image : `http://localhost:5001${item.image}`}
                alt=""
                className="w-12 h-12 rounded-lg object-cover"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.name}</p>
                <p className="text-xs text-gray-500">Requested: {item.quantity}</p>
              </div>
              <span className={`text-xs font-semibold flex items-center gap-1 shrink-0 ${
                item.issue === 'out' ? 'text-red-500' : 'text-amber-600'
              }`}>
                {item.issue === 'out' ? (
                  <><XCircle size={14} /> Out of Stock</>
                ) : (
                  <><AlertTriangle size={14} /> Only {item.stock} available</>
                )}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Order Summary */}
        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <CheckCircle size={20} className="text-primary-600" />
              Order Summary
            </h2>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {cartItems.map((item) => (
                <div key={item._id} className="flex items-center justify-between py-3 border-b border-gray-50 dark:border-gray-800 last:border-0">
                  <div className="flex items-center gap-4">
                    <img
                      src={item.image.startsWith('http') ? item.image : `http://localhost:5001${item.image}`}
                      alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover bg-gray-100 dark:bg-gray-800"
                    />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">{item.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                    </div>
                  </div>
                  <span className="font-semibold text-gray-900 dark:text-white text-sm">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 mt-6 pt-6 space-y-3">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Shipping</span>
                <span className="text-primary-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white pt-3 border-t border-gray-100 dark:border-gray-800">
                <span>Grand Total</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Info */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <MapPin size={20} className="text-primary-600" />
              Shipping Information
            </h2>
            {user ? (
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <UserIcon size={18} className="text-primary-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white text-sm">{user.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                    {user.phoneNumber && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{user.phoneNumber}</p>
                    )}
                  </div>
                </div>
                {user.address && (user.address.street || user.address.city || user.address.state || user.address.zipCode || user.address.country) ? (
                  <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <MapPin size={18} className="text-primary-600 mt-0.5 shrink-0" />
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {[user.address.street, user.address.city, user.address.state, user.address.zipCode, user.address.country].filter(Boolean).join(', ')}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                    <MapPin size={18} className="text-amber-600 mt-0.5 shrink-0" />
                    <p className="text-sm text-amber-700 dark:text-amber-300">
                      No address saved.{' '}
                      <Link to="/profile" className="font-semibold underline">
                        Update your profile
                      </Link>{' '}
                      to add delivery address.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Please{' '}
                <Link to="/login" className="text-primary-600 font-semibold hover:underline">
                  Login
                </Link>{' '}
                to complete shipping details.
              </p>
            )}
          </div>

          {/* Payment */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <CreditCard size={20} className="text-primary-600" />
              Payment Method
            </h2>
            <div className="p-4 border-2 border-primary-500 bg-primary-50 dark:bg-primary-900/20 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-white dark:bg-gray-800 p-2 rounded-lg">
                  <CreditCard size={20} className="text-primary-600" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900 dark:text-white">Cash on Delivery</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Pay when items arrive</p>
                </div>
              </div>
              <CheckCircle size={20} className="text-primary-600" />
            </div>

            {checkingStock ? (
              <div className="w-full mt-6 py-4 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center gap-2 text-sm text-gray-500">
                <Loader2 size={18} className="animate-spin" />
                Checking stock availability...
              </div>
            ) : (
              <button
                disabled={!user || ordering || !canPlaceOrder}
                onClick={handlePlaceOrder}
                className="w-full mt-6 btn-primary text-lg py-4 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {ordering ? <Loader2 size={22} className="animate-spin" /> : null}
                {ordering ? 'Placing Order...' : 'Place Order'}
              </button>
            )}

            {!canPlaceOrder && !checkingStock && (
              <p className="text-center text-red-500 text-xs mt-3 font-medium">
                Please resolve stock issues before placing your order
              </p>
            )}

            {!user && (
              <p className="text-center text-red-500 text-sm mt-3 font-medium">
                Please login to place your order
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
