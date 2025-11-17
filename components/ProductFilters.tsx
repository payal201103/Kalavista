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
                <Label className="text-sm font-medium mb-4 block">Collection List</Label>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                    {collections.map((collection, index) => (
                        <div key={index} className="flex items-center space-x-2">
                            <Checkbox
                                id={`collection-${index}`}
                                checked={localFilters.collections.includes(collection)}
                                onCheckedChange={(checked) => {
                                    const newCollections = checked
                                        ? [...localFilters.collections, collection]
                                        : localFilters.collections.filter((c) => c !== collection);
                                    updateFilters({ collections: newCollections });
                                }}
                            />
                            <label
                                htmlFor={`collection-${index}`}
                                className="text-sm cursor-pointer"
                            >
                                {collection}
                            </label>
                        </div>
                    ))}
                </div>
            </div>

            <hr className="my-4 border-gray-300" />

            {/* Only Kids */}
            <div className="mb-4">
                <div className="flex items-center justify-between">
                    <Label htmlFor="only-kids" className="text-sm font-medium">
                        Only Kids
                    </Label>
                    <Switch
                        id="only-kids"
                        checked={localFilters.onlyKids}
                        onCheckedChange={(checked: boolean) => updateFilters({ onlyKids: checked })}
                    />
                </div>
            </div>

            {/* Adults */}
            <div className="mb-6">
                <div className="flex items-center justify-between">
                    <Label htmlFor="adults" className="text-sm font-medium">
                        Adults
                    </Label>
                    <Switch
                        id="adults"
                        checked={localFilters.adults}
                        onCheckedChange={(checked: boolean) => updateFilters({ adults: checked })}
                    />
                </div>
            </div>

            {/* Ad Space (Optional) */}
            <div className="mt-8 bg-gray-200 rounded-lg h-64 flex items-center justify-center">
                <span className="text-4xl font-bold text-gray-400">AD</span>
            </div>
        </div>
    );
}