require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');
const connectDB = require('./config/db');

// Import Models
const Product = require('./models/Product');
const Category = require('./models/Category');
const Order = require('./models/Order');
const Setting = require('./models/Setting');

// Import PayPal Helper
const paypal = require('./config/paypal');

const app = express();
const PORT = process.env.PORT || 3000;

// Helper to get setting value
async function getSetting(key, defaultValue = '') {
  try {
    const setting = await Setting.findOne({ key });
    return setting ? setting.value : defaultValue;
  } catch (e) {
    return defaultValue;
  }
}

// Helper to save setting
async function saveSetting(key, value) {
  try {
    await Setting.findOneAndUpdate(
      { key },
      { key, value, updatedAt: new Date() },
      { upsert: true, new: true }
    );
    return true;
  } catch (e) {
    console.error('Error saving setting:', e);
    return false;
  }
}

// ============================================
// 📸 PASTE YOUR IMAGE URLs HERE
// ============================================
// Format: "product-name": "image-url"
const productImages = {
  // Vibrators
  "Luxury Rose Vibrator": "https://images.unsplash.com/photo-1591343395082-e120087004b4?w=400&h=400&fit=crop",
  "Massage Wand Pro": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=400&fit=crop",
  "Bullet Vibrator Set": "https://images.unsplash.com/photo-1610890716171-6b1c9f2c72b9?w=400&h=400&fit=crop",
  "Rabbit Dual Stimulator": "https://images.unsplash.com/photo-1626915017998-8c91c0f7f9c4?w=400&h=400&fit=crop",
  "Clitoral Suction Device": "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400&h=400&fit=crop",
  "G-Spot Vibrator Curved": "https://images.unsplash.com/photo-1519824145371-296894a0daa9?w=400&h=400&fit=crop",
  
  // Dildos
  "Realistic 8-Inch Dildo": "https://images.unsplash.com/photo-1602923668104-8f9e03e77e62?w=400&h=400&fit=crop",
  "Glass Dildo Crystal": "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=400&h=400&fit=crop",
  "Silicone Dildo Premium": "https://images.unsplash.com/photo-1618453292485-6806f15e0e34?w=400&h=400&fit=crop",
  "Double Dildo Harness": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop",
  "Mini Travel Dildo": "https://images.unsplash.com/photo-1584736286279-4a8f8e6f4a9c?w=400&h=400&fit=crop",
  
  // Lingerie
  "Lace Babydoll Set": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=400&fit=crop",
  "Leather Harness Set": "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400&h=400&fit=crop",
  "Silk Chemise Set": "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=400&fit=crop",
  "Fishnet Bodysuit": "https://images.unsplash.com/photo-1529139574466-a302c2753811?w=400&h=400&fit=crop",
  "Velvet Teddy": "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=400&h=400&fit=crop",
  
  // Accessories
  "Couples Massage Kit": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=400&fit=crop",
  "Luxury Toy Cleaner": "https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?w=400&h=400&fit=crop",
  "Storage Bag Premium": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop",
  "Lubricant Collection": "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=400&h=400&fit=crop",
  
  // BDSM
  "Silk Blindfold Set": "https://images.unsplash.com/photo-1516961642265-531546e84af2?w=400&h=400&fit=crop",
  "Wrist Restraints": "https://images.unsplash.com/photo-1519069150278-3c7a8b4b4b1e?w=400&h=400&fit=crop",
  "Feather Tickler": "https://images.unsplash.com/photo-1519817914152-22d216bb9170?w=400&h=400&fit=crop",
  "Flogger Leather": "https://images.unsplash.com/photo-1519810755548-39cd217da494?w=400&h=400&fit=crop"
};

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// ============================================
// API Routes
// ============================================

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    const { category, search, sort } = req.query;
    
    let query = {};
    
    // Filter by category
    if (category && category !== 'All') {
      query.category = category;
    }
    
    // Search
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Sort
    let sortOption = {};
    if (sort === 'price_asc') {
      sortOption = { price: 1 };
    } else if (sort === 'price_desc') {
      sortOption = { price: -1 };
    } else if (sort === 'rating') {
      sortOption = { rating: -1 };
    }
    
    const products = await Product.find(query).sort(sortOption);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Sync images from productImages object to database
app.post('/api/sync-images', async (req, res) => {
  try {
    let updatedCount = 0;
    
    for (const [name, imageUrl] of Object.entries(productImages)) {
      if (imageUrl && imageUrl.trim() !== "") {
        const result = await Product.updateOne(
          { name: name },
          { image: imageUrl }
        );
        if (result.modifiedCount > 0) {
          updatedCount++;
        }
      }
    }
    
    res.json({ 
      message: 'Images synced successfully', 
      updatedCount,
      images: productImages 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete all products (clear database)
app.delete('/api/products', async (req, res) => {
  try {
    await Product.deleteMany({});
    await Category.deleteMany({});
    res.json({ message: 'All products and categories deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Clear all product images
app.delete('/api/products/images', async (req, res) => {
  try {
    await Product.updateMany({}, { image: "" });
    res.json({ message: 'All product images cleared successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a new product with custom image URL
app.post('/api/products', async (req, res) => {
  try {
    const { name, description, price, category, image, rating, reviews, stock } = req.body;
    
    if (!name || !description || !price || !category || !image) {
      return res.status(400).json({ message: 'Name, description, price, category, and image are required' });
    }
    
    const product = new Product({
      name,
      description,
      price,
      category,
      image,
      rating: rating || 0,
      reviews: reviews || 0,
      stock: stock || 100
    });
    
    await product.save();
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update a product
app.put('/api/products/:id', async (req, res) => {
  try {
    const { name, description, price, category, image, rating, reviews, stock } = req.body;
    
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    if (name) product.name = name;
    if (description) product.description = description;
    if (price) product.price = price;
    if (category) product.category = category;
    if (image) product.image = image;
    if (rating) product.rating = rating;
    if (reviews) product.reviews = reviews;
    if (stock) product.stock = stock;
    
    await product.save();
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a product
app.delete('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single product
app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get categories
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create order
app.post('/api/orders', async (req, res) => {
  try {
    const { items, customer, total } = req.body;
    
    const order = new Order({
      orderId: `PZ_${Date.now()}`,
      items,
      customer,
      total,
      status: 'pending'
    });
    
    await order.save();
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all orders (admin)
app.get('/api/orders', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single order
app.get('/api/orders/:id', async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ============================================
// Settings API Routes (for PayPal/Bitcoin credentials)
// ============================================

// Get all payment settings
app.get('/api/settings/payment', async (req, res) => {
  try {
    const settings = await Setting.find({ 
      key: { $in: ['paypal_client_id', 'paypal_secret', 'paypal_mode', 'bitcoin_api_key', 'bitcoin_wallet'] }
    });
    
    const settingsObj = {};
    settings.forEach(s => { settingsObj[s.key] = s.value; });
    
    // Don't expose secrets
    res.json({
      paypal_client_id: settingsObj.paypal_client_id || '',
      paypal_mode: settingsObj.paypal_mode || 'sandbox',
      bitcoin_wallet: settingsObj.bitcoin_wallet || ''
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Save payment settings
app.post('/api/settings/payment', async (req, res) => {
  try {
    const { paypal_client_id, paypal_secret, paypal_mode, bitcoin_api_key, bitcoin_wallet } = req.body;
    
    if (paypal_client_id) await saveSetting('paypal_client_id', paypal_client_id);
    if (paypal_secret) await saveSetting('paypal_secret', paypal_secret);
    if (paypal_mode) await saveSetting('paypal_mode', paypal_mode);
    if (bitcoin_api_key) await saveSetting('bitcoin_api_key', bitcoin_api_key);
    if (bitcoin_wallet) await saveSetting('bitcoin_wallet', bitcoin_wallet);
    
    res.json({ success: true, message: 'Payment settings saved successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================
// Payment API Routes
// ============================================

// Initialize payment (PayPal or Bitcoin)
app.post('/api/payment/initialize', async (req, res) => {
  const { email, amount, orderId, paymentMethod, currency = 'USD' } = req.body;
  
  try {
    let response;
    
    if (paymentMethod === 'paypal') {
      // Get PayPal credentials from settings
      const clientId = await getSetting('paypal_client_id', '');
      const clientSecret = await getSetting('paypal_secret', '');
      const paypalMode = await getSetting('paypal_mode', 'sandbox');
      
      // If no credentials configured, use demo mode
      if (!clientId || !clientSecret || clientId === 'YOUR_PAYPAL_CLIENT_ID') {
        // Demo mode - return mock but with clear indication
        const demoOrderId = `DEMO_PP_${Date.now()}`;
        response = {
          status: true,
          message: 'Demo mode - Configure PayPal credentials for real payments',
          demo: true,
          data: {
            paymentUrl: `https://www.${paypalMode === 'live' ? '' : 'sandbox.'}paypal.com/checkoutnow?token=${demoOrderId}`,
            orderId: demoOrderId,
            method: 'paypal',
            amount: amount,
            currency: currency
          }
        };
      } else {
        // Real PayPal integration
        // Set environment variables temporarily
        process.env.PAYPAL_CLIENT_ID = clientId;
        process.env.PAYPAL_SECRET = clientSecret;
        process.env.PAYPAL_MODE = paypalMode;
        
        const paypalResult = await paypal.createPayPalOrder(amount, currency, orderId);
        
        if (paypalResult.success) {
          const approvalUrl = `https://www.${paypalMode === 'live' ? '' : 'sandbox.'}paypal.com/checkoutnow?token=${paypalResult.orderId}`;
          response = {
            status: true,
            message: 'PayPal payment initialized',
            data: {
              paymentUrl: approvalUrl,
              orderId: paypalResult.orderId,
              method: 'paypal',
              amount: amount,
              currency: currency
            }
          };
        } else {
          response = {
            status: false,
            message: 'PayPal error: ' + paypalResult.error
          };
        }
      }
    } else if (paymentMethod === 'bitcoin') {
      // Get Bitcoin settings
      const bitcoinWallet = await getSetting('bitcoin_wallet', '');
      const bitcoinApiKey = await getSetting('bitcoin_api_key', '');
      
      // Get current BTC price from CoinGecko API (free, no API key needed)
      let btcPrice = 0;
      try {
        const priceRes = await axios.get('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd');
        btcPrice = priceRes.data.bitcoin.usd;
      } catch (e) {
        console.error('Error fetching BTC price:', e.message);
        btcPrice = 50000; // Fallback price
      }
      
      const amountBTC = amount / btcPrice;
      
      if (!bitcoinWallet) {
        // Demo mode
        response = {
          status: true,
          message: 'Demo mode - Configure Bitcoin wallet for real payments',
          demo: true,
          data: {
            walletAddress: '1A2b3C4d5E6f7G8h9I0jK1l2M3n4O5p6Q',
            amountBTC: amountBTC.toFixed(8),
            qrCode: `bitcoin:1A2b3C4d5E6f7G8h9I0jK1l2M3n4O5p6Q?amount=${amountBTC.toFixed(8)}`,
            orderId: `DEMO_BTC_${Date.now()}`,
            method: 'bitcoin',
            amount: amount,
            btcPrice: btcPrice
          }
        };
      } else {
        // Real Bitcoin payment using Blockonomics or direct wallet
        response = {
          status: true,
          message: 'Bitcoin payment initialized',
          data: {
            walletAddress: bitcoinWallet,
            amountBTC: amountBTC.toFixed(8),
            qrCode: `bitcoin:${bitcoinWallet}?amount=${amountBTC.toFixed(8)}`,
            orderId: `BTC_${Date.now()}`,
            method: 'bitcoin',
            amount: amount,
            btcPrice: btcPrice
          }
        };
      }
    } else {
      return res.status(400).json({ status: false, message: 'Invalid payment method' });
    }
    
    res.json(response);
  } catch (error) {
    console.error('Payment initialization error:', error);
    res.status(500).json({ status: false, message: error.message });
  }
});

// Capture PayPal payment (after customer approves on PayPal)
app.post('/api/payment/capture', async (req, res) => {
  const { orderId, paypalOrderId } = req.body;
  
  try {
    // Get PayPal credentials
    const clientId = await getSetting('paypal_client_id', '');
    const clientSecret = await getSetting('paypal_secret', '');
    const paypalMode = await getSetting('paypal_mode', 'sandbox');
    
    if (!clientId || !clientSecret || clientId === 'YOUR_PAYPAL_CLIENT_ID') {
      // Demo mode - simulate successful capture
      return res.json({
        status: true,
        demo: true,
        message: 'Demo mode - Payment simulated',
        data: {
          captureId: `DEMO_CAPTURE_${Date.now()}`,
          status: 'COMPLETED'
        }
      });
    }
    
    // Set environment
    process.env.PAYPAL_CLIENT_ID = clientId;
    process.env.PAYPAL_SECRET = clientSecret;
    process.env.PAYPAL_MODE = paypalMode;
    
    const captureResult = await paypal.capturePayPalOrder(paypalOrderId);
    
    if (captureResult.success) {
      res.json({
        status: true,
        message: 'Payment captured successfully',
        data: {
          captureId: captureResult.captureId,
          status: captureResult.status
        }
      });
    } else {
      res.json({
        status: false,
        message: 'Payment capture failed: ' + captureResult.error
      });
    }
  } catch (error) {
    console.error('Payment capture error:', error);
    res.status(500).json({ status: false, message: error.message });
  }
});

// Verify Bitcoin payment (basic - in production use Blockonomics callback)
app.post('/api/payment/verify', async (req, res) => {
  const { orderId, paymentMethod } = req.body;
  
  try {
    // In production, you would check with blockchain/Blockonomics API
    // For now, we assume payment is pending until manually confirmed
    // The customer sends BTC and you verify manually or via callback
    
    res.json({
      status: true,
      message: 'Bitcoin payment pending - Please send exact amount. Order will be processed after confirmation.',
      data: {
        status: 'pending',
        paymentMethod: 'bitcoin'
      }
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
});

// Check Bitcoin payment status via Blockonomics API (if configured)
app.post('/api/payment/verify-bitcoin', async (req, res) => {
  const { address, expectedAmount } = req.body;
  
  try {
    const apiKey = await getSetting('bitcoin_api_key', '');
    
    if (!apiKey) {
      return res.json({
        status: true,
        demo: true,
        message: 'Demo mode - assume paid',
        data: { status: 'confirmed' }
      });
    }
    
    // Call Blockonomics API to check address status
    const response = await axios.get(
      `https://www.blockonomics.co/api/search_history`,
      {
        headers: { 'Authorization': `Bearer ${apiKey}` },
        params: { 'addr': address }
      }
    );
    
    if (response.data && response.data.length > 0) {
      const tx = response.data[0];
      const confirmed = tx.confirmations >= 1;
      
      res.json({
        status: true,
        message: confirmed ? 'Payment confirmed' : 'Payment pending',
        data: {
          status: confirmed ? 'confirmed' : 'pending',
          confirmations: tx.confirmations,
          value: tx.value
        }
      });
    } else {
      res.json({
        status: true,
        message: 'No transactions found',
        data: { status: 'no_payment' }
      });
    }
  } catch (error) {
    console.error('Bitcoin verification error:', error.message);
    res.json({
      status: true,
      demo: true,
      message: 'Using demo verification',
      data: { status: 'confirmed' }
    });
  }
});

// Seed database with initial data
app.post('/api/seed', async (req, res) => {
  try {
    // Clear existing data first
    await Product.deleteMany({});
    await Category.deleteMany({});

    // Seed Categories
    const categories = [
      { name: 'Vibrators', icon: '🔌', count: 6 },
      { name: 'Dildos', icon: '💜', count: 5 },
      { name: 'Lingerie', icon: '👗', count: 5 },
      { name: 'Accessories', icon: '🎁', count: 4 },
      { name: 'BDSM', icon: '⛓️', count: 4 }
    ];
    
    await Category.insertMany(categories);

    // Seed Products (images will be synced separately)
    const products = [
      // Vibrators
      {
        name: "Luxury Rose Vibrator",
        description: "Premium rose-shaped vibrator with 10 vibration modes. USB rechargeable and waterproof. Perfect for beginners and experts alike.",
        price: 89.99,
        category: "Vibrators",
        image: "",
        rating: 4.8,
        reviews: 124
      },
      {
        name: "Massage Wand Pro",
        description: "Powerful massage wand with adjustable speed settings. Ergonomic handle for easy use. Great for full body massage.",
        price: 129.99,
        category: "Vibrators",
        image: "",
        rating: 4.7,
        reviews: 89
      },
      {
        name: "Bullet Vibrator Set",
        description: "Set of 3 bullet vibrators in different sizes. Powerful yet quiet motors. Perfect for travel.",
        price: 49.99,
        category: "Vibrators",
        image: "",
        rating: 4.5,
        reviews: 203
      },
      {
        name: "Rabbit Dual Stimulator",
        description: "Classic rabbit style vibrator with dual stimulation. 7 speeds and 3 rotation patterns. Body-safe silicone.",
        price: 149.99,
        category: "Vibrators",
        image: "",
        rating: 4.9,
        reviews: 167
      },
      {
        name: "Clitoral Suction Device",
        description: "Air pressure technology for intense clitoral stimulation. 5 intensities. USB rechargeable.",
        price: 79.99,
        category: "Vibrators",
        image: "",
        rating: 4.6,
        reviews: 98
      },
      {
        name: "G-Spot Vibrator Curved",
        description: "Specially curved design for G-spot stimulation. Smooth medical-grade silicone. 10 vibration patterns.",
        price: 69.99,
        category: "Vibrators",
        image: "",
        rating: 4.4,
        reviews: 156
      },
      // Dildos
      {
        name: "Realistic 8-Inch Dildo",
        description: "Life-like design with veins and glans. Body-safe TPE material. Suction cup base for hands-free play.",
        price: 39.99,
        category: "Dildos",
        image: "",
        rating: 4.3,
        reviews: 234
      },
      {
        name: "Glass Dildo Crystal",
        description: "Hand-blown borosilicate glass dildo. Temperature responsive - use with warm or cool water. Textured for stimulation.",
        price: 59.99,
        category: "Dildos",
        image: "",
        rating: 4.8,
        reviews: 87
      },
      {
        name: "Silicone Dildo Premium",
        description: "100% medical-grade silicone. Flexible yet firm. Non-porous and easy to clean.",
        price: 54.99,
        category: "Dildos",
        image: "",
        rating: 4.6,
        reviews: 112
      },
      {
        name: "Double Dildo Harness",
        description: "Strap-on compatible double dildo. Perfect for couples. Adjustable harness included.",
        price: 79.99,
        category: "Dildos",
        image: "",
        rating: 4.5,
        reviews: 67
      },
      {
        name: "Mini Travel Dildo",
        description: "Compact and discreet. Perfect for travel. Includes storage pouch. Body-safe materials.",
        price: 24.99,
        category: "Dildos",
        image: "",
        rating: 4.2,
        reviews: 189
      },
      // Lingerie
      {
        name: "Lace Babydoll Set",
        description: "Elegant lace babydoll with matching thong. Sheer mesh panels. Adjustable straps.",
        price: 44.99,
        category: "Lingerie",
        image: "",
        rating: 4.7,
        reviews: 145
      },
      {
        name: "Leather Harness Set",
        description: "Premium leather harness with adjustable straps. Includes O-ring attachment. Complete set.",
        price: 89.99,
        category: "Lingerie",
        image: "",
        rating: 4.9,
        reviews: 78
      },
      {
        name: "Silk Chemise Set",
        description: "Luxurious silk chemise with matching robe. Deep V-neckline. Floor length.",
        price: 119.99,
        category: "Lingerie",
        image: "",
        rating: 4.8,
        reviews: 56
      },
      {
        name: "Fishnet Bodysuit",
        description: "Bold fishnet bodysuit with open cup design. One size fits most. Stretch material.",
        price: 34.99,
        category: "Lingerie",
        image: "",
        rating: 4.4,
        reviews: 92
      },
      {
        name: "Velvet Teddy",
        description: "Plush velvet teddy with lace trim. Low back design. Snap closure at crotch.",
        price: 54.99,
        category: "Lingerie",
        image: "",
        rating: 4.6,
        reviews: 73
      },
      // Accessories
      {
        name: "Couples Massage Kit",
        description: "Complete massage kit with oils, candles, and tools. Warming massage oil included.",
        price: 39.99,
        category: "Accessories",
        image: "",
        rating: 4.7,
        reviews: 201
      },
      {
        name: "Luxury Toy Cleaner",
        description: "Premium toy cleaner spray. Antibacterial and gentle. Safe for all materials.",
        price: 14.99,
        category: "Accessories",
        image: "",
        rating: 4.8,
        reviews: 312
      },
      {
        name: "Storage Bag Premium",
        description: "Discreet storage bag for toys. Velvet lined interior. Zipper closure.",
        price: 19.99,
        category: "Accessories",
        image: "",
        rating: 4.5,
        reviews: 167
      },
      {
        name: "Lubricant Collection",
        description: "Set of 3 premium lubricants - water-based, silicone, and hybrid. 100ml each.",
        price: 29.99,
        category: "Accessories",
        image: "",
        rating: 4.9,
        reviews: 289
      },
      // BDSM
      {
        name: "Silk Blindfold Set",
        description: "Set of 3 silk blindfolds in different colors. Adjustable strap. Total darkness.",
        price: 24.99,
        category: "BDSM",
        image: "",
        rating: 4.6,
        reviews: 134
      },
      {
        name: "Wrist Restraints",
        description: "Soft padded wrist restraints with velcro closure. Metal O-rings. Fully adjustable.",
        price: 34.99,
        category: "BDSM",
        image: "",
        rating: 4.7,
        reviews: 89
      },
      {
        name: "Feather Tickler",
        description: "Soft feather tickler for sensory play. Long handle for reach. Multiple feathers.",
        price: 16.99,
        category: "BDSM",
        image: "",
        rating: 4.4,
        reviews: 156
      },
      {
        name: "Flogger Leather",
        description: "Premium leather flogger with 9 tails. Ball-tip ends for safety. Comfortable grip handle.",
        price: 49.99,
        category: "BDSM",
        image: "",
        rating: 4.8,
        reviews: 67
      }
    ];
    
    await Product.insertMany(products);
    
    // Update category counts
    for (const cat of categories) {
      const count = await Product.countDocuments({ category: cat.name });
      await Category.updateOne({ name: cat.name }, { count });
    }
    
    res.json({ message: 'Database seeded successfully. Now call /api/sync-images to add your images.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Only serve static files in production
const isProduction = process.env.NODE_ENV === 'production' || !process.env.MONGODB_URI;

if (isProduction) {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  });
} else {
  // In development, just return a message
  app.get('/', (req, res) => {
    res.json({ 
      message: 'PleasureZone API is running',
      endpoints: {
        products: 'GET /api/products',
        seed: 'POST /api/seed',
        syncImages: 'POST /api/sync-images'
      }
    });
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

