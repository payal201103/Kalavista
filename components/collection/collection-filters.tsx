'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { SlidersHorizontal } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { ProcessedCollection } from '@/types/shopify';
import { Slider } from '../ui/slider';

interface CollectionFiltersProps {
  collection: ProcessedCollection;
}

export default function CollectionFilters({ collection }: CollectionFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [priceOpen, setPriceOpen] = useState(true);
  const [typeOpen, setTypeOpen] = useState(true);
  const [vendorOpen, setVendorOpen] = useState(true);
  const [sortOpen, setSortOpen] = useState(true);

  const productTypes = Array.from(new Set(collection.products.map(p => p.productType).filter(Boolean)));
  const vendors = Array.from(new Set(collection.products.map(p => p.vendor).filter(Boolean)));

  const maxPrice = Math.ceil(
    Math.max(...collection.products.map(p => parseFloat(p.priceRange?.maxVariantPrice?.amount || '0')))
  ) || 10000;

  const currentSort = searchParams.get('sort') || 'CREATED_NEW_OLD';
  const currentAvailable = searchParams.get('available') === 'true';
  const currentPriceMin = parseInt(searchParams.get('priceMin') || '0');
  const currentPriceMax = parseInt(searchParams.get('priceMax') || String(maxPrice));
  const currentProductTypes = searchParams.get('productType')?.split(',').filter(Boolean) || [];
  const currentVendors = searchParams.get('vendor')?.split(',').filter(Boolean) || [];

  // Local filter state
  const [localFilters, setLocalFilters] = useState({
    inStockOnly: currentAvailable,
    priceRange: [currentPriceMin, currentPriceMax] as [number, number],
    productTypes: currentProductTypes,
    vendors: currentVendors,
    sortBy: currentSort,
  });

  useEffect(() => {
    setLocalFilters({
      inStockOnly: currentAvailable,
      priceRange: [currentPriceMin, currentPriceMax],
      productTypes: currentProductTypes,
      vendors: currentVendors,
      sortBy: currentSort,
    });
  }, [currentAvailable, currentPriceMin, currentPriceMax, currentSort]);

  const updateFilters = (updates: Partial<typeof localFilters>) => {
    const newFilters = { ...localFilters, ...updates };
    setLocalFilters(newFilters);

    const params = new URLSearchParams(searchParams.toString());

    // Sort
    if (newFilters.sortBy !== 'CREATED_NEW_OLD') {
      params.set('sort', newFilters.sortBy);
    } else {
      params.delete('sort');
    }

    // Availability
    if (newFilters.inStockOnly) {
      params.set('available', 'true');
    } else {
      params.delete('available');
    }

    // Price range
    if (newFilters.priceRange[0] > 0) {
      params.set('priceMin', String(newFilters.priceRange[0]));
    } else {
      params.delete('priceMin');
    }

    if (newFilters.priceRange[1] < maxPrice) {
      params.set('priceMax', String(newFilters.priceRange[1]));
    } else {
      params.delete('priceMax');
    }

    // Product types
    if (newFilters.productTypes.length > 0) {
      params.set('productType', newFilters.productTypes.join(','));
    } else {
      params.delete('productType');
    }

    // Vendors
    if (newFilters.vendors.length > 0) {
      params.set('vendor', newFilters.vendors.join(','));
    } else {
      params.delete('vendor');
    }

    params.delete('page');
    router.push(`?${params.toString()}`);
  };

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

  // Dual slider handlersCDCDCD
  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (value < localFilters.priceRange[1]) {
      updateFilters({ priceRange: [value, localFilters.priceRange[1]] });
    }
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (value > localFilters.priceRange[0]) {
      updateFilters({ priceRange: [localFilters.priceRange[0], value] });
    }
  };

  const getLeftPercentage = () => ((localFilters.priceRange[0]) / maxPrice) * 100;
  const getRightPercentage = () => ((localFilters.priceRange[1]) / maxPrice) * 100;

  return (
    <div className="w-full bg-gray-100 p-6 rounded-lg">
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <SlidersHorizontal className="w-5 h-5" />
        <h2 className="text-lg font-semibold">Filters</h2>
      </div>

      {/* Sort By */}
      <div className="mb-6">
        <Collapsible open={sortOpen} onOpenChange={setSortOpen}>
          <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
            <Label className="text-sm font-medium">Sort By</Label>
            {sortOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2 space-y-3">
            {sortOptions.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <Checkbox
                  id={`sort-${option.value}`}
                  checked={localFilters.sortBy.split(',').includes(option.value)}
                  onCheckedChange={(checked) => {
                    let selected = localFilters.sortBy.split(',').filter(Boolean);

                    if (checked) {
                      selected.push(option.value);
                    } else {
                      selected = selected.filter((v) => v !== option.value);
                    }

                    updateFilters({ sortBy: selected.join(',') });
                  }}
                />
                <label
                  htmlFor={`sort-${option.value}`}
                  className="text-sm cursor-pointer flex-1"
                >
                  {option.label}
                </label>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>
      </div>

      <hr className="my-4 border-gray-300" />

      {/* In Stock Only */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <Label htmlFor="in-stock" className="text-sm font-medium">
            In stock only
          </Label>
          <Switch
            id="in-stock"
            checked={localFilters.inStockOnly}
            onCheckedChange={(checked: boolean) =>
              updateFilters({ inStockOnly: checked })
            }
          />
        </div>
      </div>

      <hr className="my-4 border-gray-300" />

      {/* Price Range with Dual Handles */}
      <div className="mb-6">
        <Collapsible open={priceOpen} onOpenChange={setPriceOpen}>
          <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
            <Label className="text-sm font-medium">Price</Label>
            {priceOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2 space-y-4">
            {/* Price Range using shadcn Slider (same as ProductFilters) */}
            <Slider
              value={localFilters.priceRange}
              onValueChange={(value) =>
                updateFilters({ priceRange: [value[0], value[1]] })
              }
              min={0}
              max={maxPrice}
              step={1}
              className="w-full"
            />

            <div className="grid grid-cols-2 gap-2 mt-3">
              <div>
                <Label htmlFor="priceMin" className="text-xs text-muted-foreground">Min</Label>
                <Input
                  id="priceMin"
                  type="number"
                  placeholder="₹0"
                  value={localFilters.priceRange[0]}
                  onChange={(e) => {
                    const minValue = parseInt(e.target.value) || 0;
                    updateFilters({
                      priceRange: [minValue, localFilters.priceRange[1]],
                    });
                  }}
                  className="h-8"
                />
              </div>

              <div>
                <Label htmlFor="priceMax" className="text-xs text-muted-foreground">Max</Label>
                <Input
                  id="priceMax"
                  type="number"
                  placeholder={`₹${maxPrice}`}
                  value={localFilters.priceRange[1]}
                  onChange={(e) => {
                    const maxValue = parseInt(e.target.value) || maxPrice;
                    updateFilters({
                      priceRange: [localFilters.priceRange[0], maxValue],
                    });
                  }}
                  className="h-8"
                />
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>

      <hr className="my-4 border-gray-300" />

      {/* Product Types */}
      {productTypes.length > 0 && (
        <>
          <div className="mb-6">
            <Collapsible open={typeOpen} onOpenChange={setTypeOpen}>
              <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
                <Label className="text-sm font-medium">
                  Product Type ({productTypes.length})
                </Label>
                {typeOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2">
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                  {productTypes.map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={`type-${type}`}
                        checked={localFilters.productTypes.includes(type)}
                        onCheckedChange={(checked) => {
                          const newTypes = checked
                            ? [...localFilters.productTypes, type]
                            : localFilters.productTypes.filter((t) => t !== type);
                          updateFilters({ productTypes: newTypes });
                        }}
                      />
                      <label
                        htmlFor={`type-${type}`}
                        className="text-sm cursor-pointer flex-1"
                      >
                        {type}
                      </label>
                    </div>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
          <hr className="my-4 border-gray-300" />
        </>
      )}

      {/* Vendors/Brands */}
      {vendors.length > 0 && (
        <>
          <div className="mb-6">
            <Collapsible open={vendorOpen} onOpenChange={setVendorOpen}>
              <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
                <Label className="text-sm font-medium">
                  Brand ({vendors.length})
                </Label>
                {vendorOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2">
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                  {vendors.map((vendor) => (
                    <div key={vendor} className="flex items-center space-x-2">
                      <Checkbox
                        id={`vendor-${vendor}`}
                        checked={localFilters.vendors.includes(vendor)}
                        onCheckedChange={(checked) => {
                          const newVendors = checked
                            ? [...localFilters.vendors, vendor]
                            : localFilters.vendors.filter((v) => v !== vendor);
                          updateFilters({ vendors: newVendors });
                        }}
                      />
                      <label
                        htmlFor={`vendor-${vendor}`}
                        className="text-sm cursor-pointer flex-1"
                      >
                        {vendor}
                      </label>
                    </div>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
          <hr className="my-4 border-gray-300" />
        </>
      )}

      {/* Ad Space (Optional) */}
      <div className="mt-8 bg-gray-200 rounded-lg h-64 flex items-center justify-center">
        <span className="text-4xl font-bold text-gray-400">AD</span>
      </div>
    </div>
  );
}