# Sex Toys E-Commerce Website Specification

## Project Overview

- **Project Name**: PleasureZone - Sex Toys E-Commerce
- **Type**: Full Stack E-Commerce Website
- **Core Functionality**: Online store for sex toys with shopping cart, user authentication, and Paystack payment integration
- **Target Users**: Adults looking to purchase sex toys online

## Tech Stack

- **Frontend**: React.js with Vite
- **Backend**: Node.js with Express
- **Database**: In-memory (can be extended to MongoDB)
- **Payment**: Paystack
- **API**: Fake Store API (with custom sex toys data)

## UI/UX Specification

### Color Palette

- **Primary**: #E91E63 (Pink)
- **Secondary**: #1A1A2E (Dark Navy)
- **Accent**: #FFD700 (Gold)
- **Background**: #0F0F1A (Deep Dark)
- **Card Background**: #16213E (Dark Blue)
- **Text Primary**: #FFFFFF
- **Text Secondary**: #B0B0B0
- **Success**: #00C853
- **Error**: #FF1744

### Typography

- **Headings**: 'Playfair Display', serif
- **Body**: 'Poppins', sans-serif
- **Logo**: 'Playfair Display', italic

### Layout Structure

- **Header**: Fixed top navigation with logo, search, cart icon, user menu
- **Hero Section**: Full-width banner with featured products
- **Product Grid**: 4 columns desktop, 2 columns tablet, 1 column mobile
- **Product Cards**: Image, title, price, rating, add to cart button
- **Cart Modal**: Slide-in cart from right
- **Checkout**: Multi-step checkout with Paystack integration
- **Footer**: Links, newsletter, social media

### Responsive Breakpoints

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

### Visual Effects

- Hover effects on product cards (scale up, shadow)
- Smooth transitions (0.3s ease)
- Gradient overlays on images
- Glassmorphism effect on modals
- Particle background effect
- Staggered animations on page load

## Functionality Specification

### Frontend Features

1. **Product Listing**
   - Fetch products from backend API
   - Filter by category (Vibrators, Dildos, Lingerie, Accessories)
   - Search functionality
   - Sort by price, popularity

2. **Product Details**
   - Large product image
   - Description
   - Price
   - Add to cart button
   - Related products

3. **Shopping Cart**
   - Add/remove items
   - Update quantities
   - Calculate total
   - Persistent cart (localStorage)

4. **User Authentication**
   - Login/Register forms
   - Guest checkout option

5. **Checkout**
   - Shipping information form
   - Paystack payment integration
   - Order confirmation

### Backend Features

1. **API Endpoints**
   - GET /api/products - List all products
   - GET /api/products/:id - Get single product
   - GET /api/categories - List categories
   - POST /api/orders - Create order
   - POST /api/payment/initialize - Initialize Paystack payment

2. **Data**
   - Custom sex toys product data (20+ products)
   - Categories: Vibrators, Dildos, Lingerie, Accessories, BDSM

### Paystack Integration

- Initialize payment
- Handle callback
- Verify payment
- Test mode for development

## Product Categories & Data

1. **Vibrators** (6 products)
2. **Dildos** (5 products)
3. **Lingerie** (5 products)
4. **Accessories** (4 products)
5. **BDSM** (4 products)

## Acceptance Criteria

- [ ] Homepage loads with product grid
- [ ] Products can be filtered by category
- [ ] Search works correctly
- [ ] Add to cart updates cart count
- [ ] Cart shows correct items and total
- [ ] Checkout form validates input
- [ ] Paystack payment modal opens
- [ ] Order confirmation after successful payment
- [ ] Responsive on all devices
- [ ] No console errors
