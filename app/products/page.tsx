'use client';

import { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import AddToCartButton from '@/components/AddToCartButton';
import ProductFilters, { FilterState } from '@/components/ProductFilters';
import { getProducts, formatPrice, getProductImage } from '@/lib/shopify/products';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { useWishlist } from '@/contexts/WishlistContext'; // Import the wishlist hook

// Types
interface Product {
  id: string;
  handle: string;
  title: string;
  vendor?: string;
  priceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
  variants: {
    edges: Array<{
      node: any;
    }>;
  };
  tags?: string[];
  availableForSale?: boolean;
  images?: {
    edges: Array<{
      node: {
        url: string;
        altText?: string;
      };
    }>;
  };
}

function ProductsContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [collections, setCollections] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(10000);
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  const [filters, setFilters] = useState<FilterState>({
    inStockOnly: false,
    priceRange: [0, 10000],
    collections: [],
    onlyKids: false,
    adults: false,
  });

  // Updated wishlist toggle handler
  const toggleWishlist = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      const image = getProductImage(product);
      const firstVariant = product.variants.edges[0].node;
      const price = formatPrice(
        product.priceRange.minVariantPrice.amount,
        product.priceRange.minVariantPrice.currencyCode
      );

      addToWishlist({
        id: product.id,
        title: product.title,
        handle: product.handle,
        price: price,
        image: image?.url || '/placeholder.png',
        variantId: firstVariant?.id,
        variant: firstVariant?.title,
        availableForSale: firstVariant?.availableForSale ?? false,
        product: product as any,
      });
    }
  };

  // Load products
  useEffect(() => {
    async function loadProducts() {
      try {
        const { products: fetchedProducts } = await getProducts({ first: 20 });
        setProducts(fetchedProducts);
        setFilteredProducts(fetchedProducts);

        // Extract unique collections from tags or vendors
        const uniqueCollections = Array.from(
          new Set(fetchedProducts.map((p) => p.vendor || 'Marvel').filter(Boolean))
        );
        setCollections(uniqueCollections);

        // Calculate max price
        const prices = fetchedProducts.map((p) =>
          parseFloat(p.priceRange.minVariantPrice.amount)
        );
        const max = Math.max(...prices);
        setMaxPrice(Math.ceil(max));
        setFilters((prev) => ({ ...prev, priceRange: [0, Math.ceil(max)] }));

        setLoading(false);
      } catch (err) {
        console.error('Error loading products:', err);
        setError(true);
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  // Apply filters
  useEffect(() => {
    let filtered = [...products];

    // In stock filter
    if (filters.inStockOnly) {
      filtered = filtered.filter((p) => p.availableForSale !== false);
    }

    // Price range filter
    filtered = filtered.filter((p) => {
      const price = parseFloat(p.priceRange.minVariantPrice.amount);
      return price >= filters.priceRange[0] && price <= filters.priceRange[1];
    });

    // Collection filter
    if (filters.collections.length > 0) {
      filtered = filtered.filter((p) =>
        filters.collections.includes(p.vendor || 'Marvel')
      );
    }

    // Kids/Adults filter
    if (filters.onlyKids) {
      filtered = filtered.filter(
        (p) => p.tags?.some((tag) => tag.toLowerCase().includes('kids')) || false
      );
    }

    if (filters.adults) {
      filtered = filtered.filter(
        (p) => p.tags?.some((tag) => tag.toLowerCase().includes('adult')) || false
      );
    }

    setFilteredProducts(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [filters, products]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  // Pagination handlers
  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToPrevious = () => {
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  };

  const goToNext = () => {
    if (currentPage < totalPages) {
      goToPage(currentPage + 1);
    }
  };

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="h-10 bg-gray-200 rounded w-64 mb-4 animate-pulse"></div>
          <div className="h-6 bg-gray-200 rounded w-96 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <div className="h-96 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-96 bg-gray-200 rounded animate-pulse"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold mb-4">Error Loading Products</h1>
        <p className="text-muted-foreground mb-8">
          There was an error loading products. Please try again later.
        </p>
        <Button asChild>
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold mb-4">No Products Found</h1>
        <p className="text-muted-foreground mb-8">
          We're currently updating our inventory. Please check back soon!
        </p>
        <Button asChild>
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      {/* Banner */}
      <div className="w-full">
        <div className="relative w-full h-[200px] sm:h-[300px] lg:h-[700px]">
          <Image
            src="/images/product/banner.jpg"
            alt="Banner"
            fill
            className="object-cover rounded-b-2xl"
            priority
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bangers text-[#323232] drop-shadow-lg">
              MARVEL
            </h1>
            <p className="text-gray-700 text-base sm:text-lg lg:text-xl font-medium">
              Your one-stop shop for all your needs.
            </p>
          </div>
        </div>
      </div>

      {/* Products Grid with Filters */}
      <div className="lg:mx-20 px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-4">
              <ProductFilters
                filters={filters}
                onFilterChange={setFilters}
                collections={collections}
                maxPrice={maxPrice}
              />
            </div>
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-16">
                <h2 className="text-2xl font-bold mb-4">No products found</h2>
                <p className="text-muted-foreground">
                  Try adjusting your filters to see more products.
                </p>
              </div>
            ) : (
              <>
                {/* Products Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {currentProducts.map((product) => {
                    const image = getProductImage(product);
                    const price = formatPrice(
                      product.priceRange.minVariantPrice.amount,
                      product.priceRange.minVariantPrice.currencyCode
                    );
                    const variant = product.variants.edges[0].node;
                    const isInWishlistNow = isInWishlist(product.id);

                    return (
                      <Card
                        key={product.id}
                        className="overflow-hidden hover:shadow-lg transition-all border hover:border-r-4 hover:border-r-black hover:border-b-4 hover:border-b-black rounded-3xl flex flex-col"
                      >
                        <Link href={`/products/${product.handle}`} className="flex-grow flex flex-col">
                          <div className="relative aspect-square">
                            {image ? (
                              <Image
                                src={image.url}
                                alt={image.altText || product.title}
                                fill
                                className="object-cover !rounded-3xl p-3"
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              />
                            ) : (
                              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                <span className="text-gray-400">No image</span>
                              </div>
                            )}

                            {/* Wishlist Heart Button */}
                            <button
                              onClick={(e) => toggleWishlist(product, e)}
                              className="absolute top-6 right-6 z-10 bg-white rounded-full p-2 shadow-md hover:scale-110 transition-transform"
                              aria-label="Add to wishlist"
                            >
                              <Heart
                                className={`h-5 w-5 ${isInWishlistNow ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
                              />
                            </button>
                          </div>

                          <CardContent className="p-4 flex-grow flex flex-col">
                            <h3 className="font-normal mb-1 font-bangers text-xl text-[#323232] line-clamp-2">
                              {product.title}
                            </h3>
                            <p className="font-comicNeue text-sm mb-1">
                              6-inch-scale Marvel
                            </p>
                            <div className="mt-auto">
                              <p className="text-lg font-bold">{price}</p>
                              {product.vendor && (
                                <p className="text-sm text-muted-foreground">
                                  {product.vendor}
                                </p>
                              )}
                            </div>
                          </CardContent>
                        </Link>

                        <div className="p-4 pt-0 mt-auto">
                          <AddToCartButton
                            variantId={variant.id}
                            variant={variant}
                            productTitle={product.title}
                            quantity={1}
                            className="w-full rounded-full bg-[#323232] text-white"
                          />
                        </div>
                      </Card>
                    );
                  })}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-8">
                    {/* Previous Button */}
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={goToPrevious}
                      disabled={currentPage === 1}
                      className="rounded-full"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>

                    {/* Page Numbers */}
                    {getPageNumbers().map((page, index) => (
                      page === '...' ? (
                        <span key={`ellipsis-${index}`} className="px-2">
                          ...
                        </span>
                      ) : (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          onClick={() => goToPage(page as number)}
                          className={`rounded-full min-w-[40px] ${currentPage === page
                            ? 'bg-[#323232] text-white hover:bg-[#323232]/90'
                            : ''
                            }`}
                        >
                          {page}
                        </Button>
                      )
                    ))}

                    {/* Next Button */}
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={goToNext}
                      disabled={currentPage === totalPages}
                      className="rounded-full"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default function ProductsPage() {
  return <ProductsContent />;
}