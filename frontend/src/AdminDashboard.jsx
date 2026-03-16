import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FaSignOutAlt, FaPlus, FaEdit, FaTrash, FaImage, 
  FaSearch, FaTimes, FaCheck, FaArrowLeft, FaBox,
  FaPaypal, FaBitcoin, FaCog 
} from 'react-icons/fa';

const AdminDashboard = ({ onLogout }) => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showPaymentSettings, setShowPaymentSettings] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Vibrators',
    image: '',
    rating: 0,
    reviews: 0,
    stock: 100
  });
  const [paymentSettings, setPaymentSettings] = useState({
    paypal_client_id: '',
    paypal_secret: '',
    paypal_mode: 'sandbox',
    bitcoin_api_key: '',
    bitcoin_wallet: ''
  });
  const [toast, setToast] = useState(null);

  // Check if logged in
  useEffect(() => {
    const isAdmin = localStorage.getItem('pleasurezone_admin');
    if (!isAdmin) {
      navigate('/admin-login');
    }
  }, [navigate]);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
      showToast('Error fetching products', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        rating: parseFloat(formData.rating),
        reviews: parseInt(formData.reviews),
        stock: parseInt(formData.stock)
      };

      if (editingProduct) {
        const res = await fetch(`/api/products/${editingProduct._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData)
        });
        if (res.ok) {
          showToast('Product updated successfully', 'success');
        }
      } else {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData)
        });
        if (res.ok) {
          showToast('Product added successfully', 'success');
        }
      }

      setFormData({
        name: '',
        description: '',
        price: '',
        category: 'Vibrators',
        image: '',
        rating: 0,
        reviews: 0,
        stock: 100
      });
      setShowModal(false);
      setEditingProduct(null);
      fetchProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      showToast('Error saving product', 'error');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      image: product.image,
      rating: product.rating,
      reviews: product.reviews,
      stock: product.stock
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      try {
        const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
        if (res.ok) {
          showToast('Product deleted successfully', 'success');
          fetchProducts();
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        showToast('Error deleting product', 'error');
      }
    }
  };

  const handleImageUpdate = async (productId, newImageUrl) => {
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: newImageUrl })
      });
      if (res.ok) {
        showToast('Image updated successfully', 'success');
        fetchProducts();
      }
    } catch (error) {
      console.error('Error updating image:', error);
      showToast('Error updating image', 'error');
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Load payment settings
  const loadPaymentSettings = async () => {
    try {
      const res = await fetch('/api/settings/payment');
      const data = await res.json();
      setPaymentSettings({
        paypal_client_id: data.paypal_client_id || '',
        paypal_secret: '',
        paypal_mode: data.paypal_mode || 'sandbox',
        bitcoin_api_key: '',
        bitcoin_wallet: data.bitcoin_wallet || ''
      });
    } catch (error) {
      console.error('Error loading payment settings:', error);
    }
  };

  // Save payment settings
  const savePaymentSettings = async () => {
    try {
      const res = await fetch('/api/settings/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentSettings)
      });
      const data = await res.json();
      if (data.success) {
        showToast('Payment settings saved successfully!', 'success');
        setShowPaymentSettings(false);
      } else {
        showToast('Error saving settings', 'error');
      }
    } catch (error) {
      console.error('Error saving payment settings:', error);
      showToast('Error saving settings', 'error');
    }
  };

  const handlePaymentInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentSettings({ ...paymentSettings, [name]: value });
  };

  const handleLogout = () => {
    localStorage.removeItem('pleasurezone_admin');
    onLogout();
    navigate('/admin-login');
  };

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="admin-header">
        <div className="admin-header-content">
          <div className="admin-header-left">
            <Link to="/" className="admin-back-link">
              <FaArrowLeft /> Back to Store
            </Link>
            <h1><FaBox /> Admin Dashboard</h1>
          </div>
          <div className="admin-header-right">
            <button className="admin-logout-btn" onClick={handleLogout}>
              <FaSignOutAlt /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="admin-stats">
        <div className="admin-stat-card">
          <h3>Total Products</h3>
          <p className="stat-number">{products.length}</p>
        </div>
        <div className="admin-stat-card">
          <h3>Categories</h3>
          <p className="stat-number">5</p>
        </div>
        <div className="admin-stat-card">
          <h3>Total Value</h3>
          <p className="stat-number">${products.reduce((sum, p) => sum + p.price, 0).toFixed(2)}</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-search">
          <FaSearch />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            className="admin-add-btn" 
            style={{ background: 'linear-gradient(135deg, #0070BA 0%, #005EA6 100%)' }}
            onClick={() => { loadPaymentSettings(); setShowPaymentSettings(true); }}
          >
            <FaPaypal /> Payment Settings
          </button>
          <button className="admin-add-btn" onClick={() => { setEditingProduct(null); setFormData({
          name: '',
          description: '',
          price: '',
          category: 'Vibrators',
          image: '',
          rating: 0,
          reviews: 0,
          stock: 100
        }); setShowModal(true); }}>
          <FaPlus /> Add Product
        </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="admin-products-table">
        {loading ? (
          <div className="admin-loading"><div className="spinner"></div></div>
        ) : filteredProducts.length === 0 ? (
          <div className="admin-empty">
            <FaBox />
            <p>No products found</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product._id}>
                  <td>
                    <div className="admin-product-image">
                      <img 
                        src={product.image} 
                        alt={product.name}
                        onError={(e) => {e.target.src = 'https://via.placeholder.com/60x60?text=No+Img'}}
                      />
                    </div>
                  </td>
                  <td>
                    <div className="admin-product-name">
                      <span className="name">{product.name}</span>
                      <span className="desc">{product.description.substring(0, 50)}...</span>
                    </div>
                  </td>
                  <td><span className="category-badge">{product.category}</span></td>
                  <td className="price">${product.price.toFixed(2)}</td>
                  <td><span className={`stock-badge ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>{product.stock}</span></td>
                  <td>
                    <div className="admin-actions">
                      <button 
                        className="admin-action-btn edit" 
                        onClick={() => handleEdit(product)}
                        title="Edit Product (All Fields)"
                      >
                        <FaEdit />
                      </button>
                      <button 
                        className="admin-action-btn image" 
                        onClick={() => {
                          handleEdit(product);
                          // Scroll to image section after modal opens
                          setTimeout(() => {
                            const imageSection = document.querySelector('.admin-form-section .form-group input[name="image"]');
                            if (imageSection) imageSection.focus();
                          }, 100);
                        }}
                        title="Quick Image Update"
                      >
                        <FaImage />
                      </button>
                      <button 
                        className="admin-action-btn delete" 
                        onClick={() => handleDelete(product._id)}
                        title="Delete Product"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Product Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={() => { setShowModal(false); setEditingProduct(null); }}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <button className="admin-modal-close" onClick={() => { setShowModal(false); setEditingProduct(null); }}>
              <FaTimes />
            </button>
            
            <div className="admin-modal-header">
              <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <p>{editingProduct ? 'Update product details and image' : 'Add a new product to your store'}</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-form-section">
                <h3>Product Information</h3>
                <div className="admin-form-row">
                  <div className="form-group">
                    <label>Product Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter product name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Category *</label>
                    <select name="category" value={formData.category} onChange={handleInputChange}>
                      <option value="Vibrators">Vibrators</option>
                      <option value="Dildos">Dildos</option>
                      <option value="Lingerie">Lingerie</option>
                      <option value="Accessories">Accessories</option>
                      <option value="BDSM">BDSM</option>
                      <option value="Plugs">Plugs</option>
                    </select>
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter product description"
                    rows="3"
                  />
                </div>

                <div className="admin-form-row">
                  <div className="form-group">
                    <label>Price ($) *</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                    />
                  </div>
                  <div className="form-group">
                    <label>Stock</label>
                    <input
                      type="number"
                      name="stock"
                      value={formData.stock}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>
              </div>

              <div className="admin-form-section">
                <h3><FaImage /> Product Image</h3>
                <div className="form-group">
                  <label>Image URL *</label>
                  <input
                    type="url"
                    name="image"
                    value={formData.image}
                    onChange={handleInputChange}
                    required
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
                {formData.image && (
                  <div className="admin-image-preview">
                    <img 
                      src={formData.image} 
                      alt="Preview" 
                      onError={(e) => {e.target.src = 'https://via.placeholder.com/400x400?text=Invalid+URL'}}
                    />
                  </div>
                )}
              </div>

              {editingProduct && (
                <div className="admin-form-section quick-image-update">
                  <h3><FaImage /> Quick Image Update</h3>
                  <p>Paste a new image URL below to update just the image without changing other details:</p>
                  <div className="quick-update-row">
                    <input
                      type="url"
                      placeholder="Paste new image URL here..."
                      id="quickImageUrl"
                    />
                    <button
                      type="button"
                      className="quick-update-btn"
                      onClick={() => {
                        const url = document.getElementById('quickImageUrl').value;
                        if (url) {
                          handleImageUpdate(editingProduct._id, url);
                          document.getElementById('quickImageUrl').value = '';
                        }
                      }}
                    >
                      <FaCheck /> Update Image
                    </button>
                  </div>
                </div>
              )}

              <div className="admin-form-section">
                <h3>Additional Details</h3>
                <div className="admin-form-row">
                  <div className="form-group">
                    <label>Rating (0-5)</label>
                    <input
                      type="number"
                      name="rating"
                      value={formData.rating}
                      onChange={handleInputChange}
                      min="0"
                      max="5"
                      step="0.1"
                    />
                  </div>
                  <div className="form-group">
                    <label>Reviews Count</label>
                    <input
                      type="number"
                      name="reviews"
                      value={formData.reviews}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>
              </div>

              <div className="admin-modal-footer">
                <button type="button" className="admin-cancel-btn" onClick={() => { setShowModal(false); setEditingProduct(null); }}>
                  Cancel
                </button>
                <button type="submit" className="admin-submit-btn">
                  {editingProduct ? 'Update Product' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`admin-toast ${toast.type}`}>
          {toast.type === 'success' ? <FaCheck /> : <FaTimes />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Payment Settings Modal */}
      {showPaymentSettings && (
        <div className="admin-modal-overlay" onClick={() => setShowPaymentSettings(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <button className="admin-modal-close" onClick={() => setShowPaymentSettings(false)}>
              <FaTimes />
            </button>
            
            <div className="admin-modal-header">
              <h2><FaCog /> Payment Settings</h2>
              <p>Configure your PayPal and Bitcoin payment settings</p>
            </div>

            <div style={{ padding: '2rem' }}>
              {/* PayPal Settings */}
              <div className="admin-form-section">
                <h3><FaPaypal /> PayPal Settings</h3>
                <div className="settings-info">
                  <h4>How to get PayPal credentials:</h4>
                  <ol>
                    <li>Go to <a href="https://developer.paypal.com" target="_blank" rel="noopener noreferrer" style={{color: '#E91E63'}}>PayPal Developer</a></li>
                    <li>Create a PayPal app and get Client ID and Secret</li>
                    <li>Use "Sandbox" mode for testing, "Live" for real payments</li>
                  </ol>
                </div>
                <div className="form-group">
                  <label>PayPal Client ID</label>
                  <input
                    type="text"
                    name="paypal_client_id"
                    value={paymentSettings.paypal_client_id}
                    onChange={handlePaymentInputChange}
                    placeholder="Enter your PayPal Client ID"
                  />
                </div>
                <div className="form-group">
                  <label>PayPal Secret</label>
                  <input
                    type="password"
                    name="paypal_secret"
                    value={paymentSettings.paypal_secret}
                    onChange={handlePaymentInputChange}
                    placeholder="Enter your PayPal Secret (leave empty to keep current)"
                  />
                </div>
                <div className="form-group">
                  <label>Mode</label>
                  <select name="paypal_mode" value={paymentSettings.paypal_mode} onChange={handlePaymentInputChange}>
                    <option value="sandbox">Sandbox (Testing)</option>
                    <option value="live">Live (Real Payments)</option>
                  </select>
                </div>
              </div>

              {/* Bitcoin Settings */}
              <div className="admin-form-section">
                <h3><FaBitcoin /> Bitcoin Settings</h3>
                <div className="settings-info">
                  <h4>How to set up Bitcoin:</h4>
                  <ol>
                    <li>Get a Bitcoin wallet address from your preferred wallet</li>
                    <li>Optional: Sign up at <a href="https://www.blockonomics.co" target="_blank" rel="noopener noreferrer" style={{color: '#E91E63'}}>Blockonomics</a> for payment notifications</li>
                    <li>Enter your Bitcoin wallet address below</li>
                  </ol>
                </div>
                <div className="form-group">
                  <label>Bitcoin Wallet Address</label>
                  <input
                    type="text"
                    name="bitcoin_wallet"
                    value={paymentSettings.bitcoin_wallet}
                    onChange={handlePaymentInputChange}
                    placeholder="e.g., 1A2b3C4d5E6f7G8h9I0jK1l2M3n4O5p6Q"
                  />
                </div>
                <div className="form-group">
                  <label>Blockonomics API Key (Optional)</label>
                  <input
                    type="password"
                    name="bitcoin_api_key"
                    value={paymentSettings.bitcoin_api_key}
                    onChange={handlePaymentInputChange}
                    placeholder="Enter API key for payment notifications"
                  />
                </div>
              </div>

              <div className="admin-modal-footer">
                <button type="button" className="admin-cancel-btn" onClick={() => setShowPaymentSettings(false)}>
                  Cancel
                </button>
                <button type="button" className="admin-submit-btn" onClick={savePaymentSettings}>
                  Save Payment Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

