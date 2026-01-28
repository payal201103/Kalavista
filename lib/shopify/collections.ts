import { shopifyFetch } from './client';
import { GET_COLLECTIONS_QUERY, GET_COLLECTION_PRODUCTS_BY_ID_QUERY, GET_COLLECTION_QUERY } from './queries';
import { ShopifyCollection, ShopifyProduct, CollectionProductSortKey } from '@/types/shopify';

export async function getCollections(first: number = 20, filterByConfiguredCollection: boolean = true) {
  const result = await shopifyFetch<{
    collections: {
      edges: Array<{ node: ShopifyCollection }>;
    };
  }>({
    query: GET_COLLECTIONS_QUERY,
    variables: { first },
    tags: ['collections'],
  });

  //also append the products to each collection
  // This is optional and can be removed if not needed
  for (const edge of result.data.collections.edges) {
    const collection = edge.node;
    const productsResult = await shopifyFetch<{
      collection: {
        products: {
        edges: Array<{ node: ShopifyProduct }>;
      };
    }
    }>({
      query: GET_COLLECTION_PRODUCTS_BY_ID_QUERY,
      variables: { globalId: collection.id, first: 20 }, // Fetch first 20 products for each collection
      tags: [`collection-${collection.handle}`, 'collections'],
    });
    collection.products = productsResult.data.collection.products.edges.map((edge: { node: ShopifyProduct }) => edge.node) as ShopifyProduct[];
  }

  let collections = result.data.collections.edges.map((edge: { node: ShopifyCollection }) => edge.node) as ShopifyCollection[];

  return collections;
}

export async function getCollection({
  handle,
  first = 20,
  after,
  sortKey = { key: 'CREATED', reverse: true },
  filters,
}: {
  handle: string;
  first?: number;
  after?: string;
  sortKey?: CollectionProductSortKey;
  filters?: any[];
}) {
  const result = await shopifyFetch<{
    collection: ShopifyCollection & {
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
    query: GET_COLLECTION_QUERY,
    variables: {
      handle,
      first,
      after,
      sortKey: sortKey.key,
      reverse: sortKey.reverse,
      filters,
    },
    tags: [`collection-${handle}`, 'collections'],
  });

  const collection = result.data.collection;
  if (!collection) return null;

  return {
    ...collection,
    products: collection.products.edges.map(edge => edge.node),
    pageInfo: collection.products.pageInfo,
  };
}

export async function getCollectionProductsPaginated({
  handle,
  pageSize = 20,
  cursor,
  direction = 'forward',
  sortKey = { key: 'CREATED', reverse: true },
  filters,
}: {
  handle: string;
  pageSize?: number;
  cursor?: string;
  direction?: 'forward' | 'backward';
  sortKey?: CollectionProductSortKey;
  filters?: any[];
}) {
  const variables: any = {
    handle,
    sortKey: sortKey.key,
    reverse: sortKey.reverse,
    filters,
  };

  if (direction === 'forward') {
    variables.first = pageSize;
    if (cursor) variables.after = cursor;
  } else {
    variables.last = pageSize;
    if (cursor) variables.before = cursor;
  }

  const result = await shopifyFetch<{
    collection: ShopifyCollection & {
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
    query: GET_COLLECTION_QUERY,
    variables,
    tags: [`collection-${handle}`, 'collections'],
  });

  const collection = result.data.collection;
  if (!collection) return null;

  return {
    collection: {
      ...collection,
      products: collection.products.edges.map(edge => edge.node),
    },
    pageInfo: collection.products.pageInfo,
  };
}

export async function getFeaturedCollections(limit: number = 6) {
  const collections = await getCollections(limit);
  return collections.filter(collection => 
    collection.title.toLowerCase().includes('featured') ||
    collection.title.toLowerCase().includes('trending') ||
    collection.handle.includes('featured')
  ).slice(0, limit);
}

// Helper function to get collection image
export function getCollectionImage(collection: ShopifyCollection) {
  return collection.image;
}

// Helper function to build filter objects for Shopify API
export function buildProductFilters({
  available,
  price,
  productType,
  vendor,
  tag,
}: {
  available?: boolean;
  price?: { min?: number; max?: number };
  productType?: string;
  vendor?: string;
  tag?: string;
}) {
  const filters: any[] = [];

  if (available !== undefined) {
    filters.push({
      available: available,
    });
  }

  if (price) {
    if (price.min !== undefined) {
      filters.push({
        price: {
          min: price.min,
        },
      });
    }
    if (price.max !== undefined) {
      filters.push({
        price: {
          max: price.max,
        },
      });
    }
  }

  if (productType) {
    filters.push({
      productType: productType,
    });
  }

  if (vendor) {
    filters.push({
      productVendor: vendor,
    });
  }

  if (tag) {
    filters.push({
      tag: tag,
    });
  }

  return filters;
}