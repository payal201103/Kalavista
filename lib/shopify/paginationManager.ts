/**
 * Unified Pagination Manager
 * Handles both offset-based (client-side) and cursor-based (API) pagination
 */

export interface OffsetPaginationParams {
  pageSize: number;
  currentPage: number;
  totalItems: number;
}

export interface OffsetPaginationResult {
  startIndex: number;
  endIndex: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface CursorPaginationParams {
  pageSize?: number;
  cursor?: string;
  direction?: 'forward' | 'backward';
}

/**
 * Calculate offset pagination metadata
 */
export function calculateOffsetPagination({
  pageSize,
  currentPage,
  totalItems,
}: OffsetPaginationParams): OffsetPaginationResult {
  const totalPages = Math.ceil(totalItems / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  return {
    startIndex,
    endIndex,
    totalPages,
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1,
  };
}

/**
 * Get page numbers for pagination display
 */
export function getPageNumbers(
  currentPage: number,
  totalPages: number,
  maxVisible: number = 5
): (number | string)[] {
  const pages: (number | string)[] = [];

  if (totalPages <= maxVisible) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else if (currentPage <= Math.ceil(maxVisible / 2)) {
    for (let i = 1; i <= maxVisible - 1; i++) {
      pages.push(i);
    }
    pages.push('...');
    pages.push(totalPages);
  } else if (currentPage >= totalPages - Math.floor(maxVisible / 2)) {
    pages.push(1);
    pages.push('...');
    for (let i = totalPages - (maxVisible - 2); i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    pages.push(1);
    pages.push('...');
    for (let i = currentPage - 1; i <= currentPage + 1; i++) {
      pages.push(i);
    }
    pages.push('...');
    pages.push(totalPages);
  }

  return pages;
}

/**
 * Get slice of items for current page
 */
export function slicePageItems<T>(
  items: T[],
  pageSize: number,
  currentPage: number
): T[] {
  const { startIndex, endIndex } = calculateOffsetPagination({
    pageSize,
    currentPage,
    totalItems: items.length,
  });
  return items.slice(startIndex, endIndex);
}

/**
 * Build cursor-based pagination variables for GraphQL
 */
export function buildCursorVariables({
  pageSize = 20,
  cursor,
  direction = 'forward',
}: CursorPaginationParams): Record<string, any> {
  const variables: Record<string, any> = {};

  if (direction === 'forward') {
    variables.first = pageSize;
    if (cursor) {
      variables.after = cursor;
    }
  } else {
    variables.last = pageSize;
    if (cursor) {
      variables.before = cursor;
    }
  }

  return variables;
}

/**
 * Validate and sanitize page number
 */
export function validatePageNumber(
  page: number | string,
  totalPages: number,
  minPage: number = 1
): number {
  const pageNum = typeof page === 'string' ? parseInt(page, 10) : page;
  
  if (isNaN(pageNum) || pageNum < minPage) {
    return minPage;
  }
  if (pageNum > totalPages) {
    return totalPages;
  }
  
  return pageNum;
}

/**
 * Create pagination state from raw data
 */
export function createPaginationState(
  totalItems: number,
  pageSize: number,
  currentPage: number
) {
  return calculateOffsetPagination({
    pageSize,
    currentPage,
    totalItems,
  });
}
