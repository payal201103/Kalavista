import { useState, useCallback, useMemo } from 'react';
import { ShopifyProduct, ShopifyVariant } from '@/types/shopify';

export interface ProductOption {
  name: string;
  values: string[];
}

export interface SelectedOptions {
  [optionName: string]: string;
}

export interface UseProductOptionsReturn {
  availableOptions: ProductOption[];
  selectedOptions: SelectedOptions;
  selectedVariant: ShopifyVariant | null;
  isValidSelection: boolean;
  isAvailableForSale: boolean;
  price: {
    amount: string;
    currencyCode: string;
  } | null;
  compareAtPrice: {
    amount: string;
    currencyCode: string;
  } | null;
  image: {
    url: string;
    altText?: string;
  } | null;
  setSelectedOption: (optionName: string, value: string) => void;
  setSelectedOptions: (options: SelectedOptions) => void;
  resetOptions: () => void;
  getAvailableValuesForOption: (optionName: string) => string[];
}

export function useProductOptions(product: ShopifyProduct): UseProductOptionsReturn {
  // Extract all available options from product variants
  const availableOptions = useMemo((): ProductOption[] => {
    if (!product?.variants?.edges?.length) return [];

    const optionsMap = new Map<string, Set<string>>();

    product.variants.edges.forEach(({ node: variant }) => {
      variant.selectedOptions.forEach(option => {
        if (!optionsMap.has(option.name)) {
          optionsMap.set(option.name, new Set());
        }
        optionsMap.get(option.name)!.add(option.value);
      });
    });

    return Array.from(optionsMap.entries()).map(([name, values]) => ({
      name,
      values: Array.from(values),
    }));
  }, [product]);

  // Initialize selected options with first available values
  const [selectedOptions, setSelectedOptionsState] = useState<SelectedOptions>(() => {
    const initial: SelectedOptions = {};
    availableOptions.forEach(option => {
      if (option.values.length > 0) {
        initial[option.name] = option.values[0];
      }
    });
    return initial;
  });

  // Find the variant that matches selected options
  const selectedVariant = useMemo((): ShopifyVariant | null => {
    if (!product?.variants?.edges?.length || !Object.keys(selectedOptions).length) {
      return null;
    }

    const matchingVariant = product.variants.edges.find(({ node: variant }) => {
      return variant.selectedOptions.every(option => 
        selectedOptions[option.name] === option.value
      );
    });

    return matchingVariant?.node || null;
  }, [product, selectedOptions]);

  // Check if current selection is valid and available
  const isValidSelection = useMemo(() => {
    return selectedVariant !== null;
  }, [selectedVariant]);

  const isAvailableForSale = useMemo(() => {
    return selectedVariant?.availableForSale || false;
  }, [selectedVariant]);

  // Get price information from selected variant
  const price = useMemo(() => {
    return selectedVariant?.price || null;
  }, [selectedVariant]);

  const compareAtPrice = useMemo(() => {
    return selectedVariant?.compareAtPrice || null;
  }, [selectedVariant]);

  // Get image from selected variant or product
  const image = useMemo(() => {
    if (selectedVariant?.image) {
      return {
        url: selectedVariant.image.url,
        altText: selectedVariant.image.altText,
      };
    }
    
    if (product?.images?.edges?.[0]) {
      return {
        url: product.images.edges[0].node.url,
        altText: product.images.edges[0].node.altText,
      };
    }
    
    return null;
  }, [selectedVariant, product]);

  // Set a single option
  const setSelectedOption = useCallback((optionName: string, value: string) => {
    setSelectedOptionsState(prev => ({
      ...prev,
      [optionName]: value,
    }));
  }, []);

  // Set multiple options at once
  const setSelectedOptions = useCallback((options: SelectedOptions) => {
    setSelectedOptionsState(options);
  }, []);

  // Reset to default options
  const resetOptions = useCallback(() => {
    const initial: SelectedOptions = {};
    availableOptions.forEach(option => {
      if (option.values.length > 0) {
        initial[option.name] = option.values[0];
      }
    });
    setSelectedOptionsState(initial);
  }, [availableOptions]);

  // Get available values for a specific option, considering current selections
  const getAvailableValuesForOption = useCallback((optionName: string): string[] => {
    if (!product?.variants?.edges?.length) return [];

    // Get all variants that match the currently selected options (except for the requested option)
    const otherSelectedOptions = Object.entries(selectedOptions).filter(
      ([name]) => name !== optionName
    );

    const availableValues = new Set<string>();

    product.variants.edges.forEach(({ node: variant }) => {
      // Check if this variant matches all other selected options
      const matches = otherSelectedOptions.every(([name, value]) =>
        variant.selectedOptions.some(option => 
          option.name === name && option.value === value
        )
      );

      if (matches) {
        // Find the value for the requested option in this variant
        const optionValue = variant.selectedOptions.find(
          option => option.name === optionName
        )?.value;
        
        if (optionValue) {
          availableValues.add(optionValue);
        }
      }
    });

    return Array.from(availableValues);
  }, [product, selectedOptions]);

  return {
    availableOptions,
    selectedOptions,
    selectedVariant,
    isValidSelection,
    isAvailableForSale,
    price,
    compareAtPrice,
    image,
    setSelectedOption,
    setSelectedOptions,
    resetOptions,
    getAvailableValuesForOption,
  };
}
