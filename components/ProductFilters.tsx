'use client';

import { useState, useEffect } from 'react';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { SlidersHorizontal } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { ChevronDown, ChevronUp } from 'lucide-react';

export interface FilterState {
    inStockOnly: boolean;
    priceRange: [number, number];
    collections: string[];
    sortBy: string;
}

interface ProductFiltersProps {
    filters: FilterState;
    onFilterChange: (filters: FilterState) => void;
    collections: string[];
    maxPrice?: number;
}

export default function ProductFilters({
    filters,
    onFilterChange,
    collections,
    maxPrice = 800,
}: ProductFiltersProps) {
    const [localFilters, setLocalFilters] = useState<FilterState>({
        ...filters,
        sortBy: filters.sortBy || 'CREATED_NEW_OLD'
    });
    const [sortOpen, setSortOpen] = useState(true);
    const [priceOpen, setPriceOpen] = useState(true);
    const [collectionsOpen, setCollectionsOpen] = useState(true);

    // Sync localFilters with parent filters
    useEffect(() => {
        setLocalFilters({
            ...filters,
            sortBy: filters.sortBy || 'CREATED_NEW_OLD'
        });
    }, [filters]);

    const updateFilters = (updates: Partial<FilterState>) => {
        const newFilters = { ...localFilters, ...updates };
        setLocalFilters(newFilters);
        onFilterChange(newFilters);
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
                                    checked={(localFilters.sortBy || 'CREATED_NEW_OLD').split(',').includes(option.value)}
                                    onCheckedChange={(checked) => {
                                        let selected = (localFilters.sortBy || 'CREATED_NEW_OLD').split(',').filter(Boolean);

                                        if (checked) {
                                            selected.push(option.value);
                                        } else {
                                            selected = selected.filter((v) => v !== option.value);
                                        }

                                        updateFilters({ sortBy: selected.join(',') || 'CREATED_NEW_OLD' });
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

            {/* Price Range */}
            <div className="mb-6">
                <Collapsible open={priceOpen} onOpenChange={setPriceOpen}>
                    <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
                        <Label className="text-sm font-medium">Price</Label>
                        {priceOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </CollapsibleTrigger>
                    <CollapsibleContent className="mt-2 space-y-4">
                        <Slider
                            value={localFilters.priceRange}
                            onValueChange={(value) => updateFilters({ priceRange: [value[0], value[1]] })}
                            min={0}
                            max={maxPrice}
                            step={1}
                            className="w-full"
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <Label htmlFor="priceMin" className="text-xs text-muted-foreground">Min</Label>
                                <Input
                                    id="priceMin"
                                    type="number"
                                    placeholder="₹0"
                                    value={localFilters.priceRange[0]}
                                    onChange={(e) => {
                                        const minPrice = parseInt(e.target.value, 10) || 0;
                                        updateFilters({ priceRange: [minPrice, localFilters.priceRange[1]] });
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
                                        const newMaxPrice = parseInt(e.target.value, 10) || maxPrice;
                                        updateFilters({ priceRange: [localFilters.priceRange[0], newMaxPrice] });
                                    }}
                                    className="h-8"
                                />
                            </div>
                        </div>
                    </CollapsibleContent>
                </Collapsible>
            </div>

            <hr className="my-4 border-gray-300" />

            {/* Collection List */}
            <div className="mb-6">
                <Collapsible open={collectionsOpen} onOpenChange={setCollectionsOpen}>
                    <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
                        <Label className="text-sm font-medium">
                            Collection List ({collections.length})
                        </Label>
                        {collectionsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </CollapsibleTrigger>
                    <CollapsibleContent className="mt-2">
                        {collections.length === 0 ? (
                            <div className="text-sm text-gray-500 py-4">
                                Loading collections...
                            </div>
                        ) : (
                            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                                {collections.map((collection) => (
                                    <div key={collection} className="flex items-center space-x-2">
                                        <Checkbox
                                            id={`collection-${collection}`}
                                            checked={localFilters.collections.includes(collection)}
                                            onCheckedChange={(checked) => {
                                                const newCollections = checked
                                                    ? [...localFilters.collections, collection]
                                                    : localFilters.collections.filter((c) => c !== collection);
                                                updateFilters({ collections: newCollections });
                                            }}
                                        />
                                        <label
                                            htmlFor={`collection-${collection}`}
                                            className="text-sm cursor-pointer flex-1"
                                        >
                                            {collection}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CollapsibleContent>
                </Collapsible>
            </div>

            <hr className="my-4 border-gray-300" />

            {/* Ad Space (Optional) */}
            <div className="mt-8 bg-gray-200 rounded-lg h-64 flex items-center justify-center">
                <span className="text-4xl font-bold text-gray-400">AD</span>
            </div>
        </div>
    );
}