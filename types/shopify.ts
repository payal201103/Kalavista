// Shopify API Types
export interface ShopifyProduct {
  id: string;
  title: string;
  handle: string;
  description: string;
  images: {
    edges: Array<{
      node: {
        id: string;
        url: string;
        altText?: string;
        width: number;
        height: number;
      };
    }>;
  };
  variants: {
    edges: Array<{
      node: ShopifyVariant;
    }>;
  };
  priceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
    maxVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
  compareAtPriceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
  tags: string[];
  vendor: string;
  productType: string;
  createdAt: string;
  updatedAt: string;
  collections?: {
    edges: Array<{
      node: {
        id: string;
        title: string;
        handle: string;
      };
    }>;
  };
}

export interface ShopifyVariant {
  id: string;
  title: string;
  price: {
    amount: string;
    currencyCode: string;
  };
  compareAtPrice?: {
    amount: string;
    currencyCode: string;
  };
  availableForSale: boolean;
  quantityAvailable?: number;
  selectedOptions: Array<{
    name: string;
    value: string;
  }>;
  image?: {
    id: string;
    url: string;
    altText?: string;
    width: number;
    height: number;
  };
  product?: {
    id: string;
    title: string;
    handle: string;
    images: {
      edges: Array<{
        node: {
          id: string;
          url: string;
          altText?: string;
          width: number;
          height: number;
        };
      }>;
    };
  };
}

export interface ShopifyCollection {
  id: string;
  title: string;
  handle: string;
  description: string;
  image?: {
    id: string;
    url: string;
    altText?: string;
    width: number;
    height: number;
  };
  products: {
    edges: Array<{
      node: ShopifyProduct;
    }>;
  };
}

// Processed collection type for pages (after getCollection transforms it)
export interface ProcessedCollection {
  id: string;
  title: string;
  handle: string;
  description: string;
  image?: {
    id: string;
    url: string;
    altText?: string;
    width: number;
    height: number;
  };
  products: ShopifyProduct[];
  pageInfo?: {
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    startCursor: string;
    endCursor: string;
  };
}

export interface ShopifyCart {
  id: string;
  lines: {
    edges: Array<{
      node: ShopifyCartLine;
    }>;
  };
  estimatedCost: {
    totalAmount: {
      amount: string;
      currencyCode: string;
    };
    subtotalAmount: {
      amount: string;
      currencyCode: string;
    };
    totalTaxAmount?: {
      amount: string;
      currencyCode: string;
    };
    totalDutyAmount?: {
      amount: string;
      currencyCode: string;
    };
  };
  checkoutUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShopifyCartLine {
  id: string;
  quantity: number;
  merchandise: ShopifyVariant;
  estimatedCost: {
    totalAmount: {
      amount: string;
      currencyCode: string;
    };
  };
}

export interface ShopifyCustomer {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  displayName: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
  defaultAddress?: ShopifyAddress;
  addresses: {
    edges: Array<{
      node: ShopifyAddress;
    }>;
  };
  orders: {
    edges: Array<{
      node: ShopifyOrder;
    }>;
  };
}

export interface ShopifyAddress {
  id: string;
  firstName?: string;
  lastName?: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  province?: string;
  country: string;
  zip: string;
  phone?: string;
}

export interface ShopifyOrder {
  id: string;
  orderNumber: number;
  email: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
  processedAt: string;
  fulfillmentStatus: 'FULFILLED' | 'UNFULFILLED' | 'PARTIALLY_FULFILLED';
  financialStatus: 'PENDING' | 'AUTHORIZED' | 'PARTIALLY_PAID' | 'PAID' | 'PARTIALLY_REFUNDED' | 'REFUNDED' | 'VOIDED';
  totalPrice: {
    amount: string;
    currencyCode: string;
  };
  subtotalPrice: {
    amount: string;
    currencyCode: string;
  };
  totalTax: {
    amount: string;
    currencyCode: string;
  };
  totalShippingPrice: {
    amount: string;
    currencyCode: string;
  };
  lineItems: {
    edges: Array<{
      node: ShopifyLineItem;
    }>;
  };
  shippingAddress?: ShopifyAddress;
  billingAddress?: ShopifyAddress;
  statusUrl: string;
}

export interface ShopifyLineItem {
  id: string;
  title: string;
  quantity: number;
  variant?: ShopifyVariant;
  originalTotalPrice: {
    amount: string;
    currencyCode: string;
  };
  discountedTotalPrice: {
    amount: string;
    currencyCode: string;
  };
}

// API Response Types
export interface ShopifyResponse<T> {
  data: T;
  extensions?: {
    cost: {
      requestedQueryCost: number;
      actualQueryCost: number;
      throttleStatus: {
        maximumAvailable: number;
        currentlyAvailable: number;
        restoreRate: number;
      };
    };
  };
  errors?: Array<{
    message: string;
    locations?: Array<{
      line: number;
      column: number;
    }>;
    path?: string[];
  }>;
}

// Cart Input Types
export interface CartLineInput {
  merchandiseId: string;
  quantity: number;
}

export interface CartInput {
  lines: CartLineInput[];
}

// Filter Types
export interface ProductFilter {
  available?: boolean;
  price?: {
    min?: number;
    max?: number;
  };
  productType?: string;
  vendor?: string;
  tag?: string;
}

// Product Sort Keys (for products queries)
export interface ProductSortKey {
  key: 'CREATED_AT' | 'UPDATED_AT' | 'TITLE' | 'PRICE' | 'BEST_SELLING' | 'RELEVANCE' | 'CREATED';
  reverse?: boolean;
}

// Collection Sort Keys (for products in collections)
export interface CollectionProductSortKey {
  key: 'TITLE' | 'PRICE' | 'BEST_SELLING' | 'CREATED' | 'ID' | 'MANUAL' | 'COLLECTION_DEFAULT' | 'RELEVANCE';
  reverse?: boolean;
}

// Customer Input Types
export interface CustomerInput {
  firstName?: string;
  lastName?: string;
  email: string;
  password: string;
  phone?: string;
  acceptsMarketing?: boolean;
}

export interface CustomerUpdateInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  acceptsMarketing?: boolean;
}

export interface AddressInput {
  firstName?: string;
  lastName?: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  province?: string;
  country: string;
  zip: string;
  phone?: string;
}

// Processed customer address type (for easier use in components)
export interface CustomerAddress {
  id: string;
  firstName?: string;
  lastName?: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  province?: string;
  country: string;
  zip: string;
  phone?: string;
}


// Auth response types
export interface CustomerAuthResponse {
  customer: ShopifyCustomer;
  accessToken: string;
  expiresAt: string;
}

export interface CustomerAccessTokenCreateInput {
  email: string;
  password: string;
}

export interface CustomerCreateInput {
  firstName?: string;
  lastName?: string;
  email: string;
  password: string;
  phone?: string;
  acceptsMarketing?: boolean;
}

// Checkout Types
export interface ShopifyCheckout {
  id: string;
  webUrl: string;
  ready: boolean;
  requiresShipping: boolean;
  totalTax: {
    amount: string;
    currencyCode: string;
  };
  totalPrice: {
    amount: string;
    currencyCode: string;
  };
  subtotalPrice: {
    amount: string;
    currencyCode: string;
  };
  lineItems: {
    edges: Array<{
      node: ShopifyLineItem;
    }>;
  };
  shippingAddress?: ShopifyAddress;
  billingAddress?: ShopifyAddress;
  availableShippingRates?: {
    ready: boolean;
    shippingRates: Array<{
      handle: string;
      title: string;
      price: {
        amount: string;
        currencyCode: string;
      };
    }>;
  };
  shippingLine?: {
    handle: string;
    title: string;
    price: {
      amount: string;
      currencyCode: string;
    };
  };
  appliedGiftCards?: Array<{
    id: string;
    balance: {
      amount: string;
      currencyCode: string;
    };
    amountUsed: {
      amount: string;
      currencyCode: string;
    };
  }>;
  discountApplications: {
    edges: Array<{
      node: ShopifyDiscountApplication;
    }>;
  };
}

export interface ShopifyDiscountApplication {
  allocationMethod: string;
  targetSelection: string;
  targetType: string;
  code?: string;
  applicable?: boolean;
  title?: string;
}

export interface CheckoutCreateInput {
  lineItems: Array<{
    variantId: string;
    quantity: number;
  }>;
  email?: string;
  shippingAddress?: AddressInput;
  billingAddress?: AddressInput;
}

export interface CheckoutLineItemUpdateInput {
  id: string;
  variantId: string;
  quantity: number;
}

export interface ShippingRate {
  handle: string;
  title: string;
  price: {
    amount: string;
    currencyCode: string;
  };
}

// Order tracking and fulfillment
export interface OrderFulfillment {
  trackingCompany?: string;
  trackingInfo?: Array<{
    number: string;
    url: string;
  }>;
  trackingUrls?: string[];
}

// Enhanced order interface for customer order management
export interface CustomerOrder extends ShopifyOrder {
  name: string;
  cancelledAt?: string;
  cancelReason?: string;
  totalRefunded?: {
    amount: string;
    currencyCode: string;
  };
  currencyCode: string;
  discountApplications: {
    edges: Array<{
      node: ShopifyDiscountApplication;
    }>;
  };
  fulfillments: OrderFulfillment[];
}

// Order status types
export type OrderFulfillmentStatus = 'FULFILLED' | 'UNFULFILLED' | 'PARTIALLY_FULFILLED';
export type OrderFinancialStatus = 'PENDING' | 'AUTHORIZED' | 'PARTIALLY_PAID' | 'PAID' | 'PARTIALLY_REFUNDED' | 'REFUNDED' | 'VOIDED';

// Inventory tracking
export interface InventoryLevel {
  available: number;
  location: {
    id: string;
    name: string;
  };
}

export interface StockStatus {
  isInStock: boolean;
  isLowStock: boolean;
  quantity: number;
  message: string;
}

// Cursor-based pagination types
export interface CursorPageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor: string | null;
  endCursor: string | null;
}

export interface ProductEdge {
  cursor: string;
  node: ShopifyProduct;
}

export interface ProductConnection {
  edges: ProductEdge[];
  pageInfo: CursorPageInfo;
}

export interface CollectionEdge {
  cursor: string;
  node: ShopifyCollection;
}

export interface CollectionConnection {
  edges: CollectionEdge[];
  pageInfo: CursorPageInfo;
}