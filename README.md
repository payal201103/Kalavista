# Complete Standalone Shopify E-Commerce Store

A comprehensive, fully-featured standalone Shopify e-commerce website built with Next.js.

## 🚀 Features

### Core E-Commerce
- ✅ **Product Browsing** - Browse all products, collections, search
- ✅ **Product Details** - Full product pages with variants, images, descriptions
- ✅ **Shopping Cart** - Add, remove, update quantities
- ✅ **Checkout** - Complete checkout with Razorpay integration
- ✅ **Order Management** - View orders, order details, order tracking
- ✅ **Order Cancellation** - Cancel orders functionality

### Customer Features
- ✅ **User Registration** - Create new accounts
- ✅ **User Login** - Sign in with email/password
- ✅ **User Profile** - View and edit profile information
- ✅ **Order History** - Complete order history with filtering
- ✅ **Order Tracking** - Track package status
- ✅ **Address Management** - Manage shipping addresses

### Payment & Checkout
- ✅ **Razorpay Integration** - Complete payment processing
- ✅ **Discount Codes** - Apply and validate discount codes
- ✅ **Multiple Payment Methods** - Razorpay + Shopify checkout
- ✅ **Order Confirmation** - Success page with order details

### Support & Information
- ✅ **Help Center** - FAQ and help articles
- ✅ **Support Page** - Contact customer service
- ✅ **Shipping Information** - Shipping policies and rates
- ✅ **Returns & Exchanges** - Return policy and process
- ✅ **Size Guide** - Product sizing information
- ✅ **Terms of Service** - Legal terms
- ✅ **Privacy Policy** - Privacy information
- ✅ **Cookie Policy** - Cookie usage information

### Search & Discovery
- ✅ **Product Search** - Search products by name, description
- ✅ **Collection Browsing** - Browse by collections
- ✅ **Featured Products** - Homepage featured products
- ✅ **New Arrivals** - Latest products section

## 📁 Project Structure

```
standalone-store/
├── lib/
│   └── shopify/          # All Shopify API utilities
│       ├── client.ts      # API client
│       ├── products.ts    # Product functions
│       ├── collections.ts # Collection functions
│       ├── cart.ts        # Cart functions
│       ├── orders.ts      # Order functions
│       ├── customers.ts   # Customer/auth functions
│       └── queries.ts    # GraphQL queries
├── hooks/                # React hooks
│   ├── use-products.ts
│   ├── use-cart.ts
│   └── use-razorpay.ts
├── types/                 # TypeScript types
├── components/           # UI components
├── app/                  # Next.js pages
│   ├── page.tsx          # Home
│   ├── products/         # Products pages
│   ├── collections/      # Collections pages
│   ├── cart/             # Cart page
│   ├── checkout/         # Checkout pages
│   ├── login/            # Login page
│   ├── register/         # Register page
│   ├── profile/          # Profile page
│   ├── orders/           # Orders pages
│   ├── search/           # Search page
│   ├── track-order/      # Order tracking
│   ├── help-center/      # Help center
│   ├── support/          # Support page
│   ├── shipping-info/    # Shipping info
│   ├── returns-exchanges/# Returns page
│   ├── size-guide/       # Size guide
│   ├── terms-of-service/ # Terms
│   ├── privacy-policy/   # Privacy
│   └── cookie-policy/    # Cookie policy
└── app/api/              # API routes
    ├── razorpay/         # Razorpay APIs
    ├── order/            # Order APIs
    └── discount/         # Discount validation
```

## 🛠️ Setup

1. **Install dependencies:**
   ```bash
   cd standalone-store
   npm install
   ```

2. **Environment variables:**
   Create `.env.local`:
   ```env
   # Shopify Configuration
   NEXT_PUBLIC_DOMAIN_NAME=your-store.myshopify.com
   NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN=your_storefront_token
   SHOPIFY_ADMIN_ACCESS_TOKEN=your_admin_token
   NEXT_PUBLIC_SHOPIFY_API_VERSION=2025-07

   # Razorpay Configuration
   NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_key_secret

   # Optional: Collection ID for featured products
   NEXT_PUBLIC_COLLECTION_ID=gid://shopify/Collection/123456789
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```

## 📄 All Pages

### Shopping Pages
- `/` - Home page with featured products
- `/products` - All products listing
- `/products/[handle]` - Product detail page
- `/collections` - All collections
- `/collections/[handle]` - Collection detail with products
- `/cart` - Shopping cart
- `/checkout` - Checkout page
- `/checkout/success` - Order confirmation

### Customer Pages
- `/login` - Sign in
- `/register` - Create account
- `/profile` - Customer profile
- `/orders` - Order history
- `/orders/[id]` - Order details with cancellation

### Discovery Pages
- `/search` - Product search
- `/track-order` - Track package

### Support Pages
- `/help-center` - FAQ and help
- `/support` - Contact support
- `/shipping-info` - Shipping information
- `/returns-exchanges` - Returns policy
- `/size-guide` - Size guide
- `/terms-of-service` - Terms
- `/privacy-policy` - Privacy policy
- `/cookie-policy` - Cookie policy

## 🔧 All Functionality

### Products
- Browse all products
- Filter by collection
- Search products
- View product details
- Variant selection
- Product recommendations

### Cart
- Add to cart
- Update quantities
- Remove items
- Cart persistence
- Cart drawer

### Checkout
- Multi-step checkout
- Shipping address
- Payment with Razorpay
- Discount code application
- Order creation

### Orders
- View all orders
- Filter orders by status
- Search orders
- View order details
- Cancel orders
- Track orders

### Customer
- Registration
- Login/Logout
- Profile management
- Order history
- Address management

## 🎨 Customization

All pages are traditional Next.js pages - edit any file directly to customize. No config files needed!

