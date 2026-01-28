'use client';

import { useState, useCallback, useEffect } from 'react';
import { calculateOffsetPagination, slicePageItems, validatePageNumber } from '@/lib/shopify/paginationManager';

export interface UsePaginationManagerProps<T> {
  items: T[];
  pageSize?: number;
  onPageChange?: (page: number) => void;
  persistToUrl?: boolean;
}

export function usePaginationManager<T>({
  items,
  pageSize = 9,
  onPageChange,
  persistToUrl = false,
}: UsePaginationManagerProps<T>) {
  const totalItems = items.length;
  const [currentPage, setCurrentPage] = useState(1);

  // Validate and update page if items change
  useEffect(() => {
    const { totalPages } = calculateOffsetPagination({
      pageSize,
      currentPage,
      totalItems,
    });

    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalItems, pageSize, currentPage]);

  const goToPage = useCallback((page: number) => {
    const { totalPages } = calculateOffsetPagination({
      pageSize,
      currentPage: 1,
      totalItems,
    });

    const validPage = validatePageNumber(page, totalPages);
    setCurrentPage(validPage);
    onPageChange?.(validPage);

    // Optionally persist to URL
    if (persistToUrl) {
      const params = new URLSearchParams();
      if (validPage > 1) {
        params.set('page', validPage.toString());
      }
      const queryString = params.toString();
      window.history.replaceState(
        {},
        '',
        queryString ? `?${queryString}` : window.location.pathname
      );
    }
  }, [pageSize, totalItems, onPageChange, persistToUrl]);

  const goToNext = useCallback(() => {
    const { totalPages } = calculateOffsetPagination({
      pageSize,
      currentPage,
      totalItems,
    });

    if (currentPage < totalPages) {
      goToPage(currentPage + 1);
    }
  }, [currentPage, pageSize, totalItems, goToPage]);

  const goToPrevious = useCallback(() => {
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  }, [currentPage, goToPage]);

  const reset = useCallback(() => {
    setCurrentPage(1);
    onPageChange?.(1);
  }, [onPageChange]);

  const paginationState = calculateOffsetPagination({
    pageSize,
    currentPage,
    totalItems,
  });

  const paginatedItems = slicePageItems(items, pageSize, currentPage);

  return {
    // State
    currentPage,
    pageSize,
    totalItems,
    totalPages: paginationState.totalPages,
    hasNextPage: paginationState.hasNextPage,
    hasPreviousPage: paginationState.hasPreviousPage,
    startIndex: paginationState.startIndex,
    endIndex: paginationState.endIndex,

    // Data
    paginatedItems,

    // Actions
    goToPage,
    goToNext,
    goToPrevious,
    reset,
  };
}
