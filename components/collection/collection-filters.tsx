'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, X, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ProcessedCollection } from '@/types/shopify';

interface CollectionFiltersProps {
  collection: ProcessedCollection;
}

function CollectionFilters({ collection }: CollectionFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(true);
  const [availabilityOpen, setAvailabilityOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);
  const [typeOpen, setTypeOpen] = useState(true);
  const [vendorOpen, setVendorOpen] = useState(true);

  // Extract unique values from products
  const productTypes = Array.from(new Set(collection.products.map(p => p.productType).filter(Boolean)));
  const vendors = Array.from(new Set(collection.products.map(p => p.vendor).filter(Boolean)));
  // Extract collection handles from nested structure
  const collectionHandles = Array.from(
    new Set(
      collection.products
        .flatMap(p => p.collections?.edges?.map(edge => edge.node.handle) || [])
        .filter(Boolean)
    )
  );

  // Current filter values from URL
  const currentSort = searchParams.get('sort') || 'CREATED_NEW_OLD';
  const currentAvailable = searchParams.get('available');
  const currentPriceMin = searchParams.get('priceMin') || '';
  const currentPriceMax = searchParams.get('priceMax') || '';
  const currentProductType = searchParams.get('productType');
  const currentVendor = searchParams.get('vendor');
  const currentCollection = searchParams.get('collectionHandle');

  // Local state for filters (not applied until user clicks Apply)
  const [localFilters, setLocalFilters] = useState({
    available: currentAvailable === 'true',
    priceMin: currentPriceMin,
    priceMax: currentPriceMax,
    productType: currentProductType || '',
    vendor: currentVendor || '',
    collectionHandle: currentCollection || '',
  });

  // Update local state when URL params change (e.g., from browser back/forward)
  useEffect(() => {
    setLocalFilters({
      available: currentAvailable === 'true',
      priceMin: currentPriceMin,
      priceMax: currentPriceMax,
      productType: currentProductType || '',
      vendor: currentVendor || '',
      collectionHandle: currentCollection || '',
    });
  }, [currentAvailable, currentPriceMin, currentPriceMax, currentProductType, currentVendor, currentCollection]);

  const updateLocalFilter = (key: string, value: string | boolean) => {
    setLocalFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());

    // Update sort if changed
    params.set('sort', currentSort);

    // Apply availability filter
    if (localFilters.available) {
      params.set('available', 'true');
    } else {
      params.delete('available');
    }

    // Apply price filters
    if (localFilters.priceMin) {
      params.set('priceMin', localFilters.priceMin);
    } else {
      params.delete('priceMin');
    }

    if (localFilters.priceMax) {
      params.set('priceMax', localFilters.priceMax);
    } else {
      params.delete('priceMax');
    }

    // Apply product type filter
    if (localFilters.productType) {
      params.set('productType', localFilters.productType);
    } else {
      params.delete('productType');
    }

    // Apply vendor filter
    if (localFilters.vendor) {
      params.set('vendor', localFilters.vendor);
    } else {
      params.delete('vendor');
    }

    // Apply collection filter
    if (localFilters.collectionHandle) {
      params.set('collectionHandle', localFilters.collectionHandle);
    } else {
      params.delete('collectionHandle');
    }

    // Reset to first page when filters change
    params.delete('page');

    router.push(`?${params.toString()}`);
  };

  const clearAllFilters = () => {
    setLocalFilters({
      available: false,
      priceMin: '',
      priceMax: '',
      productType: '',
      vendor: '',
      collectionHandle: '',
    });

    const params = new URLSearchParams();
    if (currentSort !== 'CREATED_NEW_OLD') {
      params.set('sort', currentSort);
    }
    router.push(`?${params.toString()}`);
  };

  const hasActiveFilters = currentAvailable || currentPriceMin || currentPriceMax || currentProductType || currentVendor || currentCollection;
  const hasLocalChanges =
    localFilters.available !== (currentAvailable === 'true') ||
    localFilters.priceMin !== currentPriceMin ||
    localFilters.priceMax !== currentPriceMax ||
    localFilters.productType !== (currentProductType || '') ||
    localFilters.vendor !== (currentVendor || '') ||
    localFilters.collectionHandle !== (currentCollection || '');

  // Sort options with checkbox functionality
  const sortOptions = [
    { value: 'CREATED_NEW_OLD', label: 'Newest First' },
    { value: 'CREATED_OLD_NEW', label: 'Oldest First' },
    { value: 'BEST_SELLING', label: 'Best Selling' },
    { value: 'PRICE_LOW_HIGH', label: 'Price: Low to High' },
    { value: 'PRICE_HIGH_LOW', label: 'Price: High to Low' },
    { value: 'TITLE_A_Z', label: 'Name: A to Z' },
    { value: 'TITLE_Z_A', label: 'Name: Z to A' },
    { value: 'RELEVANCE', label: 'Most Relevant' },
  ];

  return (
    <div className="space-y-4">
      {/* Sort Section with Checkboxes */}
      <Card>
        <CardHeader className="pb-4">
          <Collapsible open={sortOpen} onOpenChange={setSortOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full">
              <CardTitle className="text-base">Sort By</CardTitle>
              {sortOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </CollapsibleTrigger>
          </Collapsible>
        </CardHeader>
        <Collapsible open={sortOpen} onOpenChange={setSortOpen}>
          <CollapsibleContent>
            <CardContent className="space-y-2">
              {sortOptions.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`sort-${option.value}`}
                    checked={currentSort === option.value}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        const params = new URLSearchParams(searchParams.toString());
                        params.set('sort', option.value);
                        router.push(`?${params.toString()}`);
                      }
                    }}
                  />
                  <Label htmlFor={`sort-${option.value}`} className="text-sm cursor-pointer">
                    {option.label}
                  </Label>
                </div>
              ))}
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center">
              <Filter className="mr-2 h-4 w-4" />
              Filters
            </CardTitle>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" className="text-xs" onClick={clearAllFilters}>
                <X className="mr-1 h-3 w-3" />
                Clear All
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Availability Filter */}
          <Collapsible open={availabilityOpen} onOpenChange={setAvailabilityOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
              <Label className="text-sm font-medium">Availability</Label>
              {availabilityOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="available"
                  checked={localFilters.available}
                  onCheckedChange={(checked) =>
                    updateLocalFilter('available', checked === true)
                  }
                />
                <Label htmlFor="available" className="text-sm">In stock only</Label>
              </div>
            </CollapsibleContent>
          </Collapsible>

          <Separator />

          {/* Price Filter */}
          <Collapsible open={priceOpen} onOpenChange={setPriceOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
              <Label className="text-sm font-medium">Price</Label>
              {priceOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="priceMin" className="text-xs text-muted-foreground">Min</Label>
                  <Input
                    id="priceMin"
                    type="number"
                    placeholder="$0"
                    value={localFilters.priceMin}
                    onChange={(e) => updateLocalFilter('priceMin', e.target.value)}
                    className="h-8"
                  />
                </div>
                <div>
                  <Label htmlFor="priceMax" className="text-xs text-muted-foreground">Max</Label>
                  <Input
                    id="priceMax"
                    type="number"
                    placeholder="$999"
                    value={localFilters.priceMax}
                    onChange={(e) => updateLocalFilter('priceMax', e.target.value)}
                    className="h-8"
                  />
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>

          <Separator />

          {/* Product Type Filter */}
          {productTypes.length > 0 && (
            <>
              <Collapsible open={typeOpen} onOpenChange={setTypeOpen}>
                <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
                  <Label className="text-sm font-medium">Product Type</Label>
                  {typeOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-2 space-y-2">
                  {productTypes.slice(0, 8).map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={`type-${type}`}
                        checked={localFilters.productType === type}
                        onCheckedChange={(checked) =>
                          updateLocalFilter('productType', checked ? type : '')
                        }
                      />
                      <Label htmlFor={`type-${type}`} className="text-sm">{type}</Label>
                    </div>
                  ))}
                </CollapsibleContent>
              </Collapsible>
              <Separator />
            </>
          )}

          {/* Vendor Filter */}
          {vendors.length > 0 && (
            <Collapsible open={vendorOpen} onOpenChange={setVendorOpen}>
              <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
                <Label className="text-sm font-medium">Brand</Label>
                {vendorOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2 space-y-2">
                {vendors.slice(0, 8).map((vendor) => (
                  <div key={vendor} className="flex items-center space-x-2">
                    <Checkbox
                      id={`vendor-${vendor}`}
                      checked={localFilters.vendor === vendor}
                      onCheckedChange={(checked) =>
                        updateLocalFilter('vendor', checked ? vendor : '')
                      }
                    />
                    <Label htmlFor={`vendor-${vendor}`} className="text-sm">{vendor}</Label>
                  </div>
                ))}
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* Collection Filter */}
          {collectionHandles.length > 0 && (
            <>
              <Separator />
              <Collapsible open={true}>
                <CollapsibleTrigger className="flex items-center justify-between w-full">
                  <Label className="text-sm font-medium">Collections</Label>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-2 space-y-2">
                  {collectionHandles.map((handle) => (
                    <div key={handle} className="flex items-center space-x-2">
                      <Checkbox
                        id={`collection-${handle}`}
                        checked={localFilters.collectionHandle === handle}
                        onCheckedChange={(checked) =>
                          updateLocalFilter('collectionHandle', checked ? handle : '')
                        }
                      />
                      <Label htmlFor={`collection-${handle}`} className="text-sm capitalize">
                        {handle.replace(/-/g, ' ')}
                      </Label>
                    </div>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            </>
          )}

          {/* Apply Filters Button */}
          {hasLocalChanges && (
            <div className="pt-4 border-t">
              <Button
                onClick={applyFilters}
                className="w-full mt-4"
                variant="default"
              >
                Apply Filters
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mobile Filter Toggle */}
      <div className="lg:hidden">
        <Button
          variant="outline"
          onClick={() => setIsFiltersOpen(!isFiltersOpen)}
          className="w-full"
        >
          <Filter className="mr-2 h-4 w-4" />
          {isFiltersOpen ? 'Hide Filters' : 'Show Filters'}
        </Button>
      </div>
    </div>
  );
}

export default function CollectionFiltersContent({ collection }: CollectionFiltersProps) {
  return(
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
      <div className="animate-pulse">
        <div className="h-10 bg-gray-200 rounded w-64 mb-4"></div>
        <div className="h-6 bg-gray-200 rounded w-96 animate-pulse"></div>
      </div>
    </div>
    }>
      <CollectionFiltersContent collection={collection} />
    </Suspense>
  )
}