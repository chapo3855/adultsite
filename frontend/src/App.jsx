
import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaSearch, FaTimes, FaStar, FaPlus, FaMinus, FaCheck, FaHome, FaSignInAlt, FaUserPlus, FaTrash, FaEdit, FaImage, FaPaypal, FaBitcoin } from 'react-icons/fa';

// Import Admin Components
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';

// Auth Context
const AuthContext = createContext();

const useAuth = () => useContext(AuthContext);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('pleasurezone_user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    localStorage.setItem('pleasurezone_user', JSON.stringify(user));
  }, [user]);

  const login = (email, password) => {
    if (email && password) {
      setUser({ email, name: email.split('@')[0] });
      return true;
    }
    return false;
  };

  const register = (name, email, password) => {
    if (name && email && password) {
      setUser({ email, name });
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Cart Context
const CartContext = createContext();

const useCart = () => useContext(CartContext);

const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('pleasurezone_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('pleasurezone_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    // Use _id from MongoDB, fallback to id
    const productId = product._id || product.id;
    setCart(prev => {
const existing = prev.find(item => item._id === productId);
      if (existing) {
        return prev.map(item => 
item._id === productId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
// Store _id consistently
      return [...prev, { ...product, _id: productId, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
setCart(prev => prev.filter(item => item._id !== id));
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => {
      const newCart = prev.map(item => {
if (item._id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(item => item !== null);
      return newCart;
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ 
      cart, addToCart, removeFromCart, updateQuantity, clearCart, 
      cartTotal, cartCount, isCartOpen, setIsCartOpen 
    }}>
      {children}
    </CartContext.Provider>
  );
};

// Toast Component
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast ${type}`}>
      <span className="toast-icon">{type === 'success' ? '✓' : '✕'}</span>
      <span>{message}</span>
    </div>
  );
};

// Auth Modal Component
const AuthModal = ({ isOpen, onClose, mode, setMode }) => {
  const { login, register } = useAuth();
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    if (mode === 'login') {
      if (login(formData.email, formData.password)) {
        onClose();
      } else {
        setError('Invalid credentials');
      }
    } else {
      if (register(formData.name, formData.email, formData.password)) {
        onClose();
      } else {
        setError('Registration failed');
      }
    }
  };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={e => e.stopPropagation()}>
        <button className="close-auth" onClick={onClose}>
          <FaTimes />
        </button>
        
        <div className="auth-header">
          <h2>{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
          <p>{mode === 'login' ? 'Sign in to your account' : 'Join PleasureZone today'}</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required 
                placeholder="Enter your name"
              />
            </div>
          )}
          <div className="form-group">
            <label>Email</label>
            <input 
              type="email" 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required 
              placeholder="Enter your email"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required 
              placeholder="Enter your password"
            />
          </div>
          
          {error && <p className="auth-error">{error}</p>}
          
          <button type="submit" className="auth-submit">
            {mode === 'login' ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-switch">
          <p>
            {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
              {mode === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// Header Component
const Header = ({ searchQuery, setSearchQuery }) => {
  const { cartCount, setIsCartOpen } = useCart();
  const { user, logout } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const openLogin = () => {
    setAuthMode('login');
    setAuthModalOpen(true);
  };

  const openRegister = () => {
    setAuthMode('register');
    setAuthModalOpen(true);
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // The search will be triggered by the input's onChange
      // Just blur the input to indicate search is triggered
      e.target.blur();
    }
  };

  return (
    <>
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">PleasureZone</Link>
          
          <div className="search-bar">
            <input 
              type="text" 
              placeholder="Search for products..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
            />
            <button className="search-btn" onClick={() => setSearchQuery(searchQuery)}>
              <FaSearch />
            </button>
          </div>
          
          <div className="header-icons">
            {user ? (
              <div className="user-menu">
                <span className="user-greeting">Hi, {user.name}</span>
                <button className="header-icon logout-btn" onClick={logout} title="Logout">
                  <FaSignInAlt />
                </button>
              </div>
            ) : (
              <div className="auth-buttons">
                <button className="auth-btn login-btn" onClick={openLogin}>
                  <FaSignInAlt /> Sign In
                </button>
                <button className="auth-btn register-btn" onClick={openRegister}>
                  <FaUserPlus /> Sign Up
                </button>
              </div>
            )}
            <button className="header-icon" onClick={() => setIsCartOpen(true)}>
              <FaShoppingCart />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>
          </div>
        </div>
      </header>
      
      <AuthModal 
        isOpen={authModalOpen} 
        onClose={() => setAuthModalOpen(false)} 
        mode={authMode}
        setMode={setAuthMode}
      />
    </>
  );
};

// Cart Modal Component
const CartModal = () => {
  const { cart, removeFromCart, updateQuantity, cartTotal, isCartOpen, setIsCartOpen } = useCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  return (
    <div className="cart-overlay" onClick={() => setIsCartOpen(false)}>
      <div className="cart-modal" onClick={e => e.stopPropagation()}>
        <div className="cart-header">
          <h2>Your Cart</h2>
          <button className="close-cart" onClick={() => setIsCartOpen(false)}>
            <FaTimes />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="empty-cart">
            <FaShoppingCart />
            <p>Your cart is empty</p>
            <button className="add-to-cart" onClick={() => setIsCartOpen(false)}>
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map(item => (
                <div key={item._id} className="cart-item">
                  <img src={item.image} alt={item.name} className="cart-item-image" />
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <span className="cart-item-price">${item.price.toFixed(2)} x {item.quantity} = ${(item.price * item.quantity).toFixed(2)}</span>
                    <div className="quantity-controls">
                      <button className="qty-btn" onClick={() => updateQuantity(item._id, -1)} disabled={item.quantity <= 1}>
                        <FaMinus />
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button className="qty-btn" onClick={() => updateQuantity(item._id, 1)}>
                        <FaPlus />
                      </button>
                    </div>
                    <button className="remove-item" onClick={() => removeFromCart(item._id)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              <div className="cart-total">
                <span>Total</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <button className="checkout-btn" onClick={() => {
                setIsCartOpen(false);
                navigate('/checkout');
              }}>
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Hero Component
const Hero = () => (
  <section className="hero">
    <div className="hero-content">
      <h1>Discover <span>Pleasure</span> Like Never Before</h1>
      <p>Premium quality sex toys and accessories for your intimate moments. Discreet shipping, premium quality, ultimate pleasure.</p>
      <div className="hero-stats">
        <div className="stat">
          <div className="stat-number">24+</div>
          <div className="stat-label">Products</div>
        </div>
        <div className="stat">
          <div className="stat-number">5</div>
          <div className="stat-label">Categories</div>
        </div>
        <div className="stat">
          <div className="stat-number">4.8★</div>
          <div className="stat-label">Rating</div>
        </div>
      </div>
    </div>
  </section>
);

// Product Card Component
const ProductCard = ({ product, addToCart, onViewDetails }) => (
  <div className="product-card">
    <div className="product-image" onClick={() => onViewDetails && onViewDetails(product)} style={{ cursor: 'pointer' }}>
      <img src={product.image} alt={product.name} onError={(e) => {e.target.src = 'https://via.placeholder.com/400x400?text=No+Image'}} />
      <div className="product-overlay"></div>
      <span className="category-tag">{product.category}</span>
    </div>
    <div className="product-info">
      <h3 onClick={() => onViewDetails && onViewDetails(product)} style={{ cursor: 'pointer' }}>{product.name}</h3>
      <p className="product-description">{product.description}</p>
      <div className="product-rating">
        <span className="stars">
          {[...Array(5)].map((_, i) => (
            <FaStar key={i} color={i < Math.floor(product.rating) ? '#FFD700' : '#444'} />
          ))}
        </span>
        <span className="rating-text">({product.reviews} reviews)</span>
      </div>
      <div className="product-footer">
        <span className="price">${product.price.toFixed(2)}</span>
        <button className="add-to-cart" onClick={() => addToCart(product)}>
          <FaPlus /> Add
        </button>
      </div>
    </div>
  </div>
);

// Product Detail Modal Component
const ProductDetailModal = ({ product, onClose, addToCart }) => {
  if (!product) return null;

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="product-detail-modal" onClick={e => e.stopPropagation()}>
        <button className="close-auth" onClick={onClose}>
          <FaTimes />
        </button>
        
        <div className="product-detail-content">
          <div className="product-detail-image">
            <img src={product.image} alt={product.name} onError={(e) => {e.target.src = 'https://via.placeholder.com/400x400?text=No+Image'}} />
          </div>
          <div className="product-detail-info">
            <span className="category-badge">{product.category}</span>
            <h2>{product.name}</h2>
            <div className="product-rating">
              <span className="stars">
                {[...Array(5)].map((_, i) => (
                  <FaStar key={i} color={i < Math.floor(product.rating) ? '#FFD700' : '#444'} />
                ))}
              </span>
              <span className="rating-text">({product.reviews} reviews)</span>
            </div>
            <p className="product-detail-description">{product.description}</p>
            <div className="product-detail-price">
              <span className="price">${product.price.toFixed(2)}</span>
            </div>
            <div className="product-detail-actions">
              <button className="add-to-cart" onClick={() => { addToCart(product); onClose(); }}>
                <FaPlus /> Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Product List Component
const ProductList = ({ searchQuery }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { addToCart } = useCart();

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/categories')
        ]);
        const productsData = await productsRes.json();
        const categoriesData = await categoriesRes.json();
        setProducts(productsData);
        setCategories([{ name: 'All', icon: '🏠' }, ...categoriesData]);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="main-content">
      <Hero />
      
      <div className="category-filter">
        {categories.map(cat => (
          <button
            key={cat.name}
            className={`category-btn ${selectedCategory === cat.name ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat.name)}
          >
            {cat.icon} {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product, index) => (
            <div key={product._id} style={{ animationDelay: `${index * 0.1}s` }}>
              <ProductCard product={product} addToCart={addToCart} onViewDetails={setSelectedProduct} />
            </div>
          ))}
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
          addToCart={addToCart}
        />
      )}
    </div>
  );
};

// Checkout Component
const Checkout = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'United States'
  });
  const [paymentMethod, setPaymentMethod] = useState('paypal');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [showPaymentDetails, setShowPaymentDetails] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [paymentVerified, setPaymentVerified] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePayment = async () => {
    setLoading(true);

    try {
      const response = await fetch('/api/payment/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          amount: cartTotal,
          orderId: `PZ_${Date.now()}`,
          paymentMethod: paymentMethod,
          currency: 'USD'
        })
      });

      const data = await response.json();

      if (data.status) {
        setPaymentDetails(data.data);
        setShowPaymentDetails(true);
        
        // Show warning if demo mode
        if (data.demo) {
          setToast({ message: 'Demo mode: Configure payment settings for real transactions', type: 'info' });
        }
      } else {
        setToast({ message: data.message || 'Payment initialization failed. Please try again.', type: 'error' });
      }
    } catch (error) {
      setToast({ message: 'Payment failed. Please try again.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Verify PayPal payment after redirect
  const verifyPayPalPayment = async () => {
    if (!paymentDetails || paymentMethod !== 'paypal') return false;
    
    try {
      const response = await fetch('/api/payment/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: paymentDetails.orderId,
          paypalOrderId: paymentDetails.orderId
        })
      });
      
      const data = await response.json();
      return data.status;
    } catch (error) {
      console.error('PayPal verification error:', error);
      return false;
    }
  };

  // Verify Bitcoin payment
  const verifyBitcoinPayment = async () => {
    if (!paymentDetails || paymentMethod !== 'bitcoin') return false;
    
    try {
      const response = await fetch('/api/payment/verify-bitcoin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: paymentDetails.walletAddress,
          expectedAmount: paymentDetails.amountBTC
        })
      });
      
      const data = await response.json();
      return data.data && data.data.status === 'confirmed';
    } catch (error) {
      console.error('Bitcoin verification error:', error);
      return false;
    }
  };

  const confirmOrder = async () => {
    setLoading(true);
    
    try {
      // Verify payment first
      let paymentSuccess = false;
      
      if (paymentMethod === 'paypal') {
        paymentSuccess = await verifyPayPalPayment();
      } else if (paymentMethod === 'bitcoin') {
        // For Bitcoin, we confirm the order and let admin verify payment later
        paymentSuccess = true; // In demo mode, assume success
        setToast({ message: 'Order placed! Send Bitcoin to the address shown. Order will be processed after payment confirmation.', type: 'info' });
      }
      
      if (!paymentSuccess && paymentMethod === 'paypal') {
        setToast({ message: 'Payment verification failed. Please try again.', type: 'error' });
        setLoading(false);
        return;
      }
      
      // Create order
      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          customer: formData,
          total: cartTotal,
          paymentMethod: paymentMethod,
          paymentStatus: paymentMethod === 'bitcoin' ? 'pending' : 'paid',
          paymentReference: paymentDetails.orderId
        })
      });

      const orderData = await orderResponse.json();

      if (orderData.success) {
        clearCart();
        navigate('/success');
      } else {
        setToast({ message: 'Order failed. Please try again.', type: 'error' });
      }
    } catch (error) {
      setToast({ message: 'Order failed. Please try again.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    navigate('/');
    return null;
  }

  // Show payment details (PayPal or Bitcoin)
  if (showPaymentDetails && paymentDetails) {
    return (
      <div className="checkout-page">
        <div className="payment-details-container">
          <div className="payment-details-card">
            <h2>
              {paymentMethod === 'paypal' ? <><FaPaypal /> PayPal Payment</> : <><FaBitcoin /> Bitcoin Payment</>}
            </h2>
            
            {paymentMethod === 'paypal' ? (
              <div className="paypal-info">
                <p>Click the button below to complete your payment via PayPal.</p>
                <div className="payment-amount">
                  <span className="label">Amount:</span>
                  <span className="value">${cartTotal.toFixed(2)}</span>
                </div>
                <a 
                  href={paymentDetails.paymentUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="paypal-pay-btn"
                >
                  <FaPaypal /> Pay with PayPal
                </a>
                <p className="payment-note">You will be redirected to PayPal to complete your payment. After payment, come back and click Confirm Order.</p>
                <p className="payment-demo-notice">{paymentDetails.demo ? '⚠️ Demo Mode - No real payment will be processed' : ''}</p>
              </div>
            ) : (
              <div className="bitcoin-info">
                <p>Send the exact amount of Bitcoin to the address below:</p>
                <div className="btc-amount">
                  <span className="label">Amount:</span>
                  <span className="value">{paymentDetails.amountBTC} BTC</span>
                </div>
                <div className="btc-price">
                  <span className="label">Rate:</span>
                  <span className="value">${paymentDetails.btcPrice?.toLocaleString()}/BTC</span>
                </div>
                <div className="btc-address">
                  <span className="label">Bitcoin Address:</span>
                  <code className="value">{paymentDetails.walletAddress}</code>
                  <button 
                    className="copy-btn"
                    onClick={() => {
                      navigator.clipboard.writeText(paymentDetails.walletAddress);
                      setToast({ message: 'Address copied!', type: 'success' });
                    }}
                  >
                    Copy
                  </button>
                </div>
                <div className="btc-qr">
                  <p>Or scan QR code:</p>
                  <div className="qr-placeholder">
                    {/* In production, use a QR code library */}
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(paymentDetails.qrCode)}`}
                      alt="Bitcoin QR Code"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <span className="qr-text">{paymentDetails.qrCode}</span>
                  </div>
                </div>
                <p className="payment-note">Send exactly {paymentDetails.amountBTC} BTC to this address. Send screenshot and click Confirm Order.</p>
                <p className="payment-demo-notice">{paymentDetails.demo ? '⚠️ Demo Mode - No real payment required' : ''}</p>
              </div>
            )}
            
            <div className="payment-actions">
              <button 
                className="confirm-order-btn"
                onClick={confirmOrder}
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Confirm Order'}
              </button>
              <button 
                className="back-btn"
                onClick={() => setShowPaymentDetails(false)}
              >
                Back to Checkout
              </button>
            </div>
          </div>
        </div>
        {toast && (
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        )}
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-form">
          <h2>Shipping Information</h2>
          <form onSubmit={handlePayment}>
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Address</label>
              <input type="text" name="address" value={formData.address} onChange={handleChange} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input type="text" name="city" value={formData.city} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>State</label>
                <input type="text" name="state" value={formData.state} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>ZIP Code</label>
                <input type="text" name="zip" value={formData.zip} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Country</label>
                <select name="country" value={formData.country} onChange={handleChange}>
                  <option value="Australia">Australia</option>
                  <option value="USA">United States</option>
                  <option value="UK">United Kingdom</option>
                  <option value="Canada">Canada</option>
                </select>
              </div>
            </div>
          </form>
        </div>

        <div className="order-summary">
          <h2>Order Summary</h2>
          <div className="summary-items">
            {cart.map(item => (
              <div key={item._id} className="summary-item">
                <img src={item.image} alt={item.name} />
                <div className="summary-item-info">
                  <h4>{item.name}</h4>
                  <span className="summary-item-price">${item.price.toFixed(2)} x {item.quantity} = ${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="summary-totals">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
          </div>
          
          <div className="payment-methods">
            <h3>Select Payment Method</h3>
            <div className="payment-options">
              <label className={`payment-option ${paymentMethod === 'paypal' ? 'selected' : ''}`}>
                <input 
                  type="radio" 
                  name="paymentMethod" 
                  value="paypal" 
                  checked={paymentMethod === 'paypal'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <FaPaypal className="payment-icon" />
                <span>PayPal</span>
              </label>
              <label className={`payment-option ${paymentMethod === 'bitcoin' ? 'selected' : ''}`}>
                <input 
                  type="radio" 
                  name="paymentMethod" 
                  value="bitcoin" 
                  checked={paymentMethod === 'bitcoin'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <FaBitcoin className="payment-icon" />
                <span>Bitcoin</span>
              </label>
            </div>
          </div>
          
          <button className="payment-btn" onClick={handlePayment} disabled={loading}>
            {loading ? 'Processing...' : paymentMethod === 'paypal' ? 'Pay with PayPal' : 'Pay with Bitcoin'}
          </button>
        </div>
      </div>
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
};

// Success Component
const Success = () => {
  const navigate = useNavigate();

  return (
    <div className="success-page">
      <div className="success-content">
        <div className="success-icon">
          <FaCheck />
        </div>
        <h1>Order Confirmed!</h1>
        <p>Thank you for your purchase. Your order has been placed successfully and will be shipped soon.</p>
        <button className="continue-shopping" onClick={() => navigate('/')}>
          <FaHome /> Continue Shopping
        </button>
      </div>
    </div>
  );
};

// Footer Component
const Footer = () => (
  <footer className="footer">
    <div className="footer-content">
      <div className="footer-section">
        <h3>PleasureZone</h3>
        <p>Your trusted destination for premium quality adult toys and accessories. Discreet shipping guaranteed.</p>
      </div>
      <div className="footer-section">
        <h3>Quick Links</h3>
        <Link to="/">Home</Link>
        <Link to="/">Products</Link>
        <Link to="/checkout">Checkout</Link>
      </div>
      <div className="footer-section">
        <h3>Categories</h3>
        <Link to="/">Vibrators</Link>
        <Link to="/">Dildos</Link>
        <Link to="/">Lingerie</Link>
        <Link to="/">Accessories</Link>
        <Link to="/">Plugs</Link>
      </div>
      <div className="footer-section">
        <h3>Contact</h3>
        <p>Email: info@pleasurezone.com</p>
        <p>Phone: +1607200768</p>
        <p>Hours: 24/7 Online</p>
      </div>
    </div>
    <div className="footer-bottom">
      <p>© 2024 PleasureZone. All rights reserved. 18+ Only</p>
    </div>
  </footer>
);

// Main App Component
const App = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdmin, setIsAdmin] = useState(() => {
    return localStorage.getItem('pleasurezone_admin') === 'true';
  });

  const handleAdminLogin = () => {
    localStorage.setItem('pleasurezone_admin', 'true');
    setIsAdmin(true);
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('pleasurezone_admin');
    setIsAdmin(false);
  };

  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <div className="app">
            <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
            <CartModal />
            <Routes>
              <Route path="/" element={<ProductList searchQuery={searchQuery} />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/success" element={<Success />} />
              <Route path="/admin-login" element={<AdminLogin onLogin={handleAdminLogin} />} />
              <Route path="/admin" element={<AdminDashboard onLogout={handleAdminLogout} />} />
            </Routes>
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;

