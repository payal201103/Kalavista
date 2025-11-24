'use client';

import React from 'react';
// import CategoryCard from './CategoryCard';

// Product Card Skeleton
export function ProductCardSkeleton() {
  return (
    <div className="w-full animate-pulse">
      <div className="relative">
        <div className="w-full aspect-[3/4] bg-gray-200 rounded-sm" />
        <div className="absolute top-2 right-2 w-8 h-8 bg-gray-300 rounded-full" />
      </div>
      <div className="mt-2 sm:mt-3 flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="h-4 bg-gray-200 rounded mb-2" />
          <div className="h-3 bg-gray-200 rounded w-20" />
        </div>
        <div className="w-8 h-8 bg-gray-200 rounded-full" />
      </div>
    </div>
  );
}

// Product Grid Skeleton
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function CategoryCardSkeleton() {

  return (
    <div className="hidden lg:grid grid-cols-3 gap-1 sm:gap-1 col-span-2 lg:col-span-3">
      <div className="space-y-1 sm:space-y-1">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="w-full aspect-[1/1] bg-gray-200 rounded-sm h-auto" />
        ))}
      </div>

      <div className="w-full aspect-[1/2] bg-gray-200 rounded-sm h-auto" />

      <div className="space-y-1 sm:space-y-1">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="w-full aspect-[1/1] bg-gray-200 rounded-sm h-auto" />
        ))}
      </div>
    </div>

  );
}
// Cart Item Skeleton
export function CartItemSkeleton() {
  return (
    <div className="flex gap-4 p-4 border-b border-gray-200 animate-pulse">
      <div className="w-24 h-24 bg-gray-200 rounded flex-shrink-0" />
      <div className="flex-1">
        <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
        <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
        <div className="h-4 bg-gray-200 rounded w-20" />
      </div>
      <div className="flex flex-col items-end gap-2">
        <div className="h-4 bg-gray-200 rounded w-16" />
        <div className="h-8 bg-gray-200 rounded w-20" />
      </div>
    </div>
  );
}

// Order Card Skeleton
export function OrderCardSkeleton() {
  return (
    <div className="border border-gray-200 rounded-lg p-6 animate-pulse">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="h-6 bg-gray-200 rounded w-32 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-24" />
        </div>
        <div className="h-6 bg-gray-200 rounded w-20" />
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-4 bg-gray-200 rounded w-full" />
        <div className="h-4 bg-gray-200 rounded w-3/4" />
      </div>
      <div className="h-5 bg-gray-200 rounded w-24" />
    </div>
  );
}

// Page Header Skeleton
export function PageHeaderSkeleton() {
  return (
    <div className="mb-8 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-64 mb-4" />
      <div className="h-4 bg-gray-200 rounded w-96" />
    </div>
  );
}

// Product Detail Skeleton
export function ProductDetailSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
      {/* Image Section */}
      <div>
        <div className="w-full aspect-[3/4] bg-gray-200 rounded-lg mb-4" />
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="w-20 h-24 bg-gray-200 rounded" />
          ))}
        </div>
      </div>
      {/* Content Section */}
      <div>
        <div className="h-10 bg-gray-200 rounded w-3/4 mb-4" />
        <div className="h-6 bg-gray-200 rounded w-32 mb-6" />
        <div className="h-8 bg-gray-200 rounded w-40 mb-8" />
        <div className="space-y-4 mb-8">
          <div className="h-10 bg-gray-200 rounded w-full" />
          <div className="h-10 bg-gray-200 rounded w-full" />
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded w-full" />
          <div className="h-4 bg-gray-200 rounded w-5/6" />
          <div className="h-4 bg-gray-200 rounded w-4/6" />
        </div>
      </div>
    </div>
  );
}

// Table Skeleton
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="animate-pulse">
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gray-100 p-4 grid grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-4 bg-gray-300 rounded" />
          ))}
        </div>
        {/* Rows */}
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 grid grid-cols-5 gap-4 border-t border-gray-200">
            {Array.from({ length: 5 }).map((_, j) => (
              <div key={j} className="h-4 bg-gray-200 rounded" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// Form Skeleton
export function FormSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i}>
          <div className="h-4 bg-gray-200 rounded w-24 mb-2" />
          <div className="h-12 bg-gray-200 rounded w-full" />
        </div>
      ))}
      <div className="h-12 bg-gray-200 rounded w-32" />
    </div>
  );
}

// Full Page Skeleton
export function FullPageSkeleton() {
  return (
    <div className="min-h-screen bg-[#fef9f4] py-12">
      <div className="container mx-auto px-4">
        <PageHeaderSkeleton />
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}

