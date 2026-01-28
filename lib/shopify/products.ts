import { shopifyFetch } from './client';
import {
  GET_PRODUCTS_QUERY,
  GET_PRODUCT_QUERY,
  GET_PRODUCT_RECOMMENDATIONS_QUERY,
  GET_COLLECTION_PRODUCTS_BY_ID_QUERY
} from './queries';
import { ShopifyProduct, ProductSortKey } from '@/types/shopify';

export async function getProducts({
  first = 20,
  after,
  sortKey = { key: 'CREATED_AT', reverse: true },
  query,
  collectionHandle,
}: {
  first?: number;
  after?: string;
  sortKey?: ProductSortKey;
  query?: string;
  collectionHandle?: string;
} = {}) {
  // Build query string with collection filtering
  let queryString = query || '';

  // Use collection from parameter, config, or none
  const targetCollection = collectionHandle || process.env.NEXT_PUBLIC_COLLECTION_HANDLE;

  if (targetCollection) {
    const collectionQuery = `collection:${targetCollection}`;
    queryString = queryString ? `${queryString} AND ${collectionQuery}` : collectionQuery;
  }

  const result = await shopifyFetch<{
    products: {
      edges: Array<{ node: ShopifyProduct }>;
      pageInfo: {
        hasNextPage: boolean;
        hasPreviousPage: boolean;
        startCursor: string;
        endCursor: string;
      };
    };
  }>({
    query: GET_PRODUCTS_QUERY,
    variables: {
      first,
      after,
      sortKey: sortKey.key,
      reverse: sortKey.reverse,
      query: queryString,
    },
    tags: ['products'],
  });

  return {
    products: result.data.products.edges.map(edge => edge.node),
    pageInfo: result.data.products.pageInfo,
  };
}

export async function getProduct(handle: string) {
  const result = await shopifyFetch<{ product: ShopifyProduct }>({
    query: GET_PRODUCT_QUERY,
    variables: { handle },
    tags: [`product-${handle}`, 'products'],
  });

  return result.data.product;
}

export async function getProductRecommendations(productId: string) {
  const result = await shopifyFetch<{ productRecommendations: ShopifyProduct[] }>({
    query: GET_PRODUCT_RECOMMENDATIONS_QUERY,
    variables: { productId },
    tags: ['products'],
  });

  return result.data.productRecommendations;
}

export async function getFeaturedProducts(limit: number = 8, collectionHandle?: string) {
  const configuredHandle = process.env.NEXT_PUBLIC_COLLECTION_HANDLE;
  const configuredId = process.env.NEXT_PUBLIC_COLLECTION_ID;

  if (configuredId && (!collectionHandle || collectionHandle === configuredHandle)) {
    try {
      const result = await shopifyFetch<{
        collection: {
          products: {
            edges: Array<{ node: ShopifyProduct }>;
            pageInfo: {
              hasNextPage: boolean;
              hasPreviousPage: boolean;
              startCursor: string;
              endCursor: string;
            };
          };
        };
      }>({
        query: GET_COLLECTION_PRODUCTS_BY_ID_QUERY,
        variables: {
          globalId: configuredId,
          first: limit,
          sortKey: 'BEST_SELLING',
          reverse: false,
        },
        tags: ['products', 'featured'],
      });

      const productsData = result.data.collection?.products;

      return {
        products: productsData?.edges.map(edge => edge.node) || [],
        pageInfo: productsData?.pageInfo || {
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: '',
          endCursor: '',
        },
      };
    } catch (error) {
      console.error('Error fetching featured products with collection ID:', error);
    }
  }

  // Fallback to original method
  return getProducts({
    first: limit,
    sortKey: { key: 'BEST_SELLING', reverse: false },
    collectionHandle: collectionHandle || configuredHandle,
  });
}

export async function getNewArrivals(limit: number = 12) {
  try {
    const result = await shopifyFetch<{
      products: {
        edges: Array<{ node: ShopifyProduct }>;
        pageInfo: {
          hasNextPage: boolean;
          hasPreviousPage: boolean;
          startCursor: string;
          endCursor: string;
        };
      };
    }>({
      query: GET_PRODUCTS_QUERY,
      variables: {
        first: limit,
        sortKey: 'CREATED_AT',
        reverse: true,
      },
      tags: ['products', 'new-arrivals'],
    });

    return {
      products: result.data.products.edges.map(edge => edge.node),
      pageInfo: result.data.products.pageInfo,
    };
  } catch (error) {
    console.error('Error fetching new arrivals:', error);
    return { products: [], pageInfo: {} };
  }
}

export async function searchProducts(searchTerm: string, limit: number = 20, collectionHandle?: string) {
  const configuredHandle = process.env.NEXT_PUBLIC_COLLECTION_HANDLE;

  return getProducts({
    first: limit,
    query: searchTerm,
    sortKey: { key: 'RELEVANCE', reverse: false },
    collectionHandle: collectionHandle || configuredHandle,
  });
}

// Helper function to format product price
export function formatPrice(amount: string, currencyCode: string = 'USD') {
  const numericAmount = parseFloat(amount);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
  }).format(numericAmount);
}

// Helper function to check if product is on sale
export function isProductOnSale(product: ShopifyProduct) {
  const variant = product?.variants?.edges[0]?.node;
  if (!variant) return false;

  return variant.compareAtPrice &&
    parseFloat(variant.compareAtPrice.amount) > parseFloat(variant.price.amount);
}

// Helper function to get product's main image
export function getProductImage(product: ShopifyProduct) {
  return product.images.edges[0]?.node;
}

// Helper function to get variant by selected options
export function getVariantByOptions(product: ShopifyProduct, selectedOptions: Record<string, string>) {
  return product.variants.edges.find(({ node: variant }) =>
    variant.selectedOptions.every(option =>
      selectedOptions[option.name] === option.value
    )
  )?.node;
}

// Function to get all product handles for static generation
export async function getAllProductHandles() {
  try {
    const allHandles: string[] = [];
    let hasNextPage = true;
    let after: string | undefined;

    while (hasNextPage) {
      const result = await getProducts({
        first: 250, // Max products per request
        after,
      });

      const handles = result.products.map(product => product.handle);
      allHandles.push(...handles);

      hasNextPage = result.pageInfo.hasNextPage;
      after = result.pageInfo.endCursor;

      // Safety check to prevent infinite loops
      if (allHandles.length > 800) {
        console.warn('Breaking loop - too many products for static generation');
        break;
      }
    }

    return allHandles;
  } catch (error) {
    console.error('Error fetching all product handles:', error);
    return [];
  }
}

/**
 * Get all products with pagination support
 */
export async function getAllProductsPaginated({
  pageSize = 20,
  cursor,
  direction = 'forward',
  sortKey = { key: 'CREATED_AT', reverse: true },
  query,
  collectionHandle,
}: {
  pageSize?: number;
  cursor?: string;
  direction?: 'forward' | 'backward';
  sortKey?: ProductSortKey;
  query?: string;
  collectionHandle?: string;
} = {}) {
  let queryString = query || '';
  const targetCollection = collectionHandle || process.env.NEXT_PUBLIC_COLLECTION_HANDLE;

  if (targetCollection) {
    const collectionQuery = `collection:${targetCollection}`;
    queryString = queryString ? `${queryString} AND ${collectionQuery}` : collectionQuery;
  }

  const variables: any = {
    sortKey: sortKey.key,
    reverse: sortKey.reverse,
    query: queryString,
  };

  if (direction === 'forward') {
    variables.first = pageSize;
    if (cursor) variables.after = cursor;
  } else {
    variables.last = pageSize;
    if (cursor) variables.before = cursor;
  }

  const result = await shopifyFetch<{
    products: {
      edges: Array<{ node: ShopifyProduct }>;
      pageInfo: {
        hasNextPage: boolean;
        hasPreviousPage: boolean;
        startCursor: string;
        endCursor: string;
      };
    };
  }>({
    query: GET_PRODUCTS_QUERY,
    variables,
    tags: ['products'],
  });

  return {
    products: result.data.products.edges.map(edge => edge.node),
    pageInfo: result.data.products.pageInfo,
  };
}