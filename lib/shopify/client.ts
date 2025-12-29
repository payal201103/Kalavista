import { ShopifyResponse } from '@/types/shopify';

const SHOPIFY_STORE_DOMAIN = process.env.NEXT_PUBLIC_DOMAIN_NAME || '';
const SHOPIFY_STOREFRONT_ACCESS_TOKEN = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN || '';
const SHOPIFY_ADMIN_ACCESS_TOKEN = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN || '';
const SHOPIFY_API_VERSION = process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION || '2025-07';

if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
  throw new Error('Missing required Shopify environment variables. Please set NEXT_PUBLIC_DOMAIN_NAME and NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN');
}

const STOREFRONT_API_URL = `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
const ADMIN_API_URL = `https://${SHOPIFY_STORE_DOMAIN}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`;

const DEFAULT_REVALIDATE_TIME = 60;

// Storefront API Client - Handles all customer-facing operations
export async function shopifyFetch<T>({ 
  query, 
  variables = {}, 
  cache, 
  tags,
  revalidate = DEFAULT_REVALIDATE_TIME 
}: {
  query: string;
  variables?: Record<string, any>;
  cache?: RequestCache;
  tags?: string[];
  revalidate?: number | false;
}): Promise<ShopifyResponse<T>> {
  try {
    const response = await fetch(STOREFRONT_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': SHOPIFY_STOREFRONT_ACCESS_TOKEN,
      },
      body: JSON.stringify({ query, variables }),
      ...(cache && { cache }),
      next: { 
        ...(tags && { tags }),
        ...(revalidate !== false && { revalidate }) 
      },
    });

    if (!response.ok) {
      throw new Error(`Shopify Storefront API error: ${response.status} ${response.statusText}`);
    }

    const json = await response.json();

    if (json.errors) {
      console.error('GraphQL errors:', json.errors);
      throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
    }

    return json;
  } catch (error) {
    console.error('Shopify fetch error:', error);
    throw error;
  }
}

// Admin API Client - Handles administrative operations like order creation
export async function shopifyAdminFetch<T>({ 
  query, 
  variables = {}, 
  cache = 'no-store'
}: {
  query: string;
  variables?: Record<string, any>;
  cache?: RequestCache;
}): Promise<ShopifyResponse<T>> {
  if (!SHOPIFY_ADMIN_ACCESS_TOKEN) {
    throw new Error('Missing SHOPIFY_ADMIN_ACCESS_TOKEN environment variable');
  }

  try {
    const response = await fetch(ADMIN_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': SHOPIFY_ADMIN_ACCESS_TOKEN,
      },
      body: JSON.stringify({ query, variables }),
      cache,
    });

    if (!response.ok) {
      throw new Error(`Shopify Admin API error: ${response.status} ${response.statusText}`);
    }

    const json = await response.json();

    if (json.errors) {
      console.error('Admin GraphQL errors:', json.errors);
      throw new Error(`Admin GraphQL errors: ${JSON.stringify(json.errors)}`);
    }

    return json;
  } catch (error) {
    console.error('Shopify admin fetch error:', error);
    throw error;
  }
}

// Helper function to handle API errors gracefully
export function handleShopifyError(error: unknown): string {
  if (error instanceof Error) {
    // Check for common Shopify error patterns
    if (error.message.includes('GraphQL errors')) {
      return 'There was an issue processing your request. Please try again.';
    }
    if (error.message.includes('network')) {
      return 'Network error. Please check your connection and try again.';
    }
    return error.message;
  }
  return 'An unexpected error occurred. Please try again.';
}

// Utility function to check if Shopify is properly configured
export function isShopifyConfigured(): boolean {
  return !!(SHOPIFY_STORE_DOMAIN && SHOPIFY_STOREFRONT_ACCESS_TOKEN);
}

// Utility function to check if Shopify Admin API is configured
export function isShopifyAdminConfigured(): boolean {
  return !!(SHOPIFY_STORE_DOMAIN && SHOPIFY_ADMIN_ACCESS_TOKEN);
}

// Get store configuration info
export function getStoreConfig() {
  return {
    domain: SHOPIFY_STORE_DOMAIN,
    apiVersion: SHOPIFY_API_VERSION,
    hasStorefrontToken: !!SHOPIFY_STOREFRONT_ACCESS_TOKEN,
    hasAdminToken: !!SHOPIFY_ADMIN_ACCESS_TOKEN,
  };
}