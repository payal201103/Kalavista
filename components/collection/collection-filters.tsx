'use client';

import { useState } from 'react';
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

export default function CollectionFilters({ collection }: CollectionFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [availabilityOpen, setAvailabilityOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);
  const [typeOpen, setTypeOpen] = useState(true);
  const [vendorOpen, setVendorOpen] = useState(true);

  // Extract unique values from products
  const productTypes = Array.from(new Set(collection.products.map(p => p.productType).filter(Boolean)));
  const vendors = Array.from(new Set(collection.products.map(p => p.vendor).filter(Boolean)));
  const collectionHandles = Array.from(new Set(collection.products.map(p => p.collectionHandle).filter(Boolean)));

  // Current filter values
  const currentSort = searchParams.get('sort') || 'CREATED_NEW_OLD';
  const currentAvailable = searchParams.get('available');
  const currentPriceMin = searchParams.get('priceMin') || '';
  const currentPriceMax = searchParams.get('priceMax') || '';
  const currentProductType = searchParams.get('productType');
  const currentVendor = searchParams.get('vendor');
  const currentCollection = searchParams.get('collectionHandle');

  const updateFilters = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === '') {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    
    // Reset to first page when filters change
    params.delete('page');
    
    router.push(`?${params.toString()}`);
  };

  const clearAllFilters = () => {
    const params = new URLSearchParams();
    if (currentSort !== 'CREATED_NEW_OLD') {
      params.set('sort', currentSort);
    }
    router.push(`?${params.toString()}`);
  };

  const hasActiveFilters = currentAvailable || currentPriceMin || currentPriceMax || currentProductType || currentVendor;

  return (
    <div className="space-y-4">
      {/* Sort Dropdown */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Sort By</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={currentSort} onValueChange={(value) => updateFilters({ sort: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CREATED_NEW_OLD">Newest First</SelectItem>
              <SelectItem value="CREATED_OLD_NEW">Oldest First</SelectItem>
              <SelectItem value="BEST_SELLING">Best Selling</SelectItem>
              <SelectItem value="PRICE_LOW_HIGH">Price: Low to High</SelectItem>
              <SelectItem value="PRICE_HIGH_LOW">Price: High to Low</SelectItem>
              <SelectItem value="TITLE_A_Z">Name: A to Z</SelectItem>
              <SelectItem value="TITLE_Z_A">Name: Z to A</SelectItem>
              <SelectItem value="RELEVANCE">Most Relevant</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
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
              <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                <X className="mr-1 h-3 w-3" />
                Clear
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Availability Filter */}
          <Collapsible open={availabilityOpen} onOpenChange={setAvailabilityOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full">
              <Label className="text-sm font-medium">Availability</Label>
              {availabilityOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="available"
                  checked={currentAvailable === 'true'}
                  onCheckedChange={(checked) => 
                    updateFilters({ available: checked ? 'true' : null })
                  }
                />
                <Label htmlFor="available" className="text-sm">In stock only</Label>
              </div>
            </CollapsibleContent>
          </Collapsible>

          <Separator />

          {/* Price Filter */}
          <Collapsible open={priceOpen} onOpenChange={setPriceOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full">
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
                    value={currentPriceMin}
                    onChange={(e) => updateFilters({ priceMin: e.target.value })}
                    className="h-8"
                  />
                </div>
                <div>
                  <Label htmlFor="priceMax" className="text-xs text-muted-foreground">Max</Label>
                  <Input
                    id="priceMax"
                    type="number"
                    placeholder="$999"
                    value={currentPriceMax}
                    onChange={(e) => updateFilters({ priceMax: e.target.value })}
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
                <CollapsibleTrigger className="flex items-center justify-between w-full">
                  <Label className="text-sm font-medium">Product Type</Label>
                  {typeOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-2 space-y-2">
                  {productTypes.slice(0, 8).map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={`type-${type}`}
                        checked={currentProductType === type}
                        onCheckedChange={(checked) => 
                          updateFilters({ productType: checked ? type : null })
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
              <CollapsibleTrigger className="flex items-center justify-between w-full">
                <Label className="text-sm font-medium">Brand</Label>
                {vendorOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2 space-y-2">
                {vendors.slice(0, 8).map((vendor) => (
                  <div key={vendor} className="flex items-center space-x-2">
                    <Checkbox
                      id={`vendor-${vendor}`}
                      checked={currentVendor === vendor}
                      onCheckedChange={(checked) => 
                        updateFilters({ vendor: checked ? vendor : null })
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
                        checked={currentCollection === handle}
                        onCheckedChange={(checked) =>
                          updateFilters({ collectionHandle: checked ? handle : null })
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
