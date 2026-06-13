import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();

const fetchProductStock = async (productId) => {
  try {
    const { data } = await api.get(`/products/${productId}`);
    return data.stock;
  } catch {
    return 0;
  }
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stockMap, setStockMap] = useState({});

  // Load cart from backend if logged in
  useEffect(() => {
    const fetchCart = async () => {
      if (user) {
        try {
          const { data } = await api.get('/cart');
          const items = data.items.map(item => ({
            ...item.productId,
            quantity: item.quantity,
            productId: item.productId._id
          }));
          setCartItems(items);
          // Fetch stock for all cart items
          const stockData = {};
          await Promise.all(items.map(async (item) => {
            const stock = await fetchProductStock(item._id);
            stockData[item._id] = stock;
          }));
          setStockMap(stockData);
        } catch (error) {
          console.error('Failed to fetch cart');
        }
      }
    };
    fetchCart();
  }, [user]);

  const addToCart = async (product, quantity = 1) => {
    if (user?.role === 'admin') {
      toast.error('Admins cannot add items to cart');
      return;
    }

    // Fetch live stock
    const stock = await fetchProductStock(product._id);
    if (stock === 0) {
      toast.error(`${product.name} is out of stock`);
      return;
    }

    const existing = cartItems.find((x) => x._id === product._id);
    const currentQty = existing ? existing.quantity : 0;
    const newQty = currentQty + quantity;

    if (newQty > stock) {
      toast.error(`Only ${stock} of "${product.name}" available`);
      return;
    }

    let newItems;
    if (existing) {
      newItems = cartItems.map((x) =>
        x._id === existing._id ? { ...x, quantity: newQty } : x
      );
    } else {
      newItems = [...cartItems, { ...product, quantity }];
    }
    setCartItems(newItems);

    if (stock !== undefined) {
      setStockMap(prev => ({ ...prev, [product._id]: stock }));
    }

    toast.success(`${product.name} added to cart`);

    if (user) {
      await syncCart(newItems);
    }
  };

  const removeFromCart = async (id) => {
    const newItems = cartItems.filter((x) => x._id !== id);
    setCartItems(newItems);
    if (user) {
      await syncCart(newItems);
    }
  };

  const updateQuantity = async (id, quantity) => {
    if (quantity < 1) return;
    // Allow decrement without stock check
    const current = cartItems.find(x => x._id === id);
    if (current && quantity > current.quantity) {
      // Incrementing — check stock
      let stock = stockMap[id];
      if (stock === undefined) {
        stock = await fetchProductStock(id);
        setStockMap(prev => ({ ...prev, [id]: stock }));
      }
      if (quantity > stock) {
        toast.error(`Only ${stock} of "${current.name}" available`);
        return;
      }
    }
    const newItems = cartItems.map((x) => (x._id === id ? { ...x, quantity } : x));
    setCartItems(newItems);
    if (user) {
      await syncCart(newItems);
    }
  };

  const refreshStock = async () => {
    if (cartItems.length === 0) return;
    const stockData = {};
    await Promise.all(cartItems.map(async (item) => {
      const stock = await fetchProductStock(item._id);
      stockData[item._id] = stock;
    }));
    setStockMap(stockData);
    return stockData;
  };

  const clearCart = async () => {
    setCartItems([]);
    if (user) {
      await api.delete('/cart');
    }
  };

  const syncCart = async (items) => {
    try {
      await api.post('/cart', {
        items: items.map((item) => ({
          productId: item._id,
          quantity: item.quantity,
        })),
      });
    } catch (error) {
      console.error('Failed to sync cart');
    }
  };

  const cartTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
        loading,
        stockMap,
        refreshStock,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
