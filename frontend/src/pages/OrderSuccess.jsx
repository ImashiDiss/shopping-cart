import { Link, Navigate, useLocation } from 'react-router-dom';
import { CheckCircle, Package, ShoppingBag, Calendar, CreditCard, Hash } from 'lucide-react';

const OrderSuccess = () => {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return <Navigate to="/" replace />;
  }

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const imageUrl = (url) =>
    url?.startsWith('http') ? url : `http://localhost:5001${url}`;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Success Header */}
      <div className="text-center mb-10">
        <div className="bg-green-100 dark:bg-green-900/30 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={44} className="text-green-600 dark:text-green-400" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">
          Order Placed Successfully!
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400 mt-2">
          Thank you for your purchase.
        </p>
      </div>

      {/* Order Info Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
            <Hash size={14} />
            <span className="text-xs font-medium">Order ID</span>
          </div>
          <p className="text-sm font-bold text-gray-900 dark:text-white font-mono">
            #{order._id.slice(-8)}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
            <Calendar size={14} />
            <span className="text-xs font-medium">Date</span>
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            {formatDate(order.createdAt)}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
            <Package size={14} />
            <span className="text-xs font-medium">Items</span>
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
            <CreditCard size={14} />
            <span className="text-xs font-medium">Payment</span>
          </div>
          <p className="text-sm font-semibold text-green-600 dark:text-green-400">
            Pending
          </p>
        </div>
      </div>

      {/* Order Items */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="font-bold text-gray-900 dark:text-white">Order Items</h2>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {order.items.map((item, i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-4">
              <img
                src={imageUrl(item.image)}
                alt={item.name}
                className="w-14 h-14 rounded-xl object-cover bg-gray-100 dark:bg-gray-800 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-white text-sm truncate">
                  {item.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Qty: {item.quantity} × ${item.price.toFixed(2)}
                </p>
              </div>
              <span className="font-semibold text-gray-900 dark:text-white text-sm shrink-0">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800">
          <div className="flex justify-between items-center">
            <span className="font-bold text-gray-900 dark:text-white">Total</span>
            <span className="font-bold text-lg text-gray-900 dark:text-white">
              ${order.totalPrice.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          to="/profile?tab=orders"
          className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-primary-500/25"
        >
          <Package size={18} />
          Track Order
        </Link>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-900 dark:text-white font-semibold rounded-xl transition-all"
        >
          <ShoppingBag size={18} />
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;