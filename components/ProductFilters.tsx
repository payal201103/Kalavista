'use client';

import { useState } from 'react';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { SlidersHorizontal } from 'lucide-react';

export interface FilterState {
    inStockOnly: boolean;
    priceRange: [number, number];
    collections: string[];
    onlyKids: boolean;
    adults: boolean;
}

export interface CollectionOption {
    id: string;
    title: string;
    handle: string;
}

interface ProductFiltersProps {
    filters: FilterState;
    onFilterChange: (filters: FilterState) => void;
    collections: CollectionOption[];
    maxPrice?: number;
}

export default function ProductFilters({
    filters,
    onFilterChange,
    collections,
    maxPrice = 10000,
}: ProductFiltersProps) {
    const [localFilters, setLocalFilters] = useState<FilterState>(filters);

    const updateFilters = (updates: Partial<FilterState>) => {
        const newFilters = { ...localFilters, ...updates };
        setLocalFilters(newFilters);
        onFilterChange(newFilters);
    };

    return (
        <div className="w-full bg-gray-100 p-6 rounded-lg">
            {/* Header */}
            <div className="flex items-center gap-2 mb-6">
                <SlidersHorizontal className="w-5 h-5" />
                <h2 className="text-lg font-semibold">Filters</h2>
            </div>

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
                <Label className="text-sm font-medium mb-4 block">Price</Label>
                <Slider
                    min={0}
                    max={maxPrice}
                    step={100}
                    value={localFilters.priceRange}
                    onValueChange={(value: number[]) =>
                        updateFilters({ priceRange: value as [number, number] })
                    }
                    className="mb-3"
                />
                <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>₹ {localFilters.priceRange[0]}</span>
                    <span>₹ {localFilters.priceRange[1]}</span>
                </div>
            </div>

            <hr className="my-4 border-gray-300" />

            {/* Collection List */}
            <div className="mb-6">
                <Label className="text-sm font-medium mb-4 block">
                    Collection List ({collections.length})
                </Label>
                
                {collections.length === 0 ? (
                    <div className="text-sm text-gray-500 py-4">
                        Loading collections...
                    </div>
                ) : (
                    <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                        {collections.map((collection) => (
                            <div key={collection.id} className="flex items-center space-x-2">
                                <Checkbox
                                    id={`collection-${collection.id}`}
                                    checked={localFilters.collections.includes(collection.handle)}
                                    onCheckedChange={(checked) => {
                                        const newCollections = checked
                                            ? [...localFilters.collections, collection.handle]
                                            : localFilters.collections.filter((c) => c !== collection.handle);
                                        updateFilters({ collections: newCollections });
                                    }}
                                />
                                <label
                                    htmlFor={`collection-${collection.id}`}
                                    className="text-sm cursor-pointer flex-1"
                                >
                                    {collection.title}
                                </label>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <hr className="my-4 border-gray-300" />

            {/* Ad Space (Optional) */}
            <div className="mt-8 bg-gray-200 rounded-lg h-64 flex items-center justify-center">
                <span className="text-4xl font-bold text-gray-400">AD</span>
            </div>
        </div>
    );
}