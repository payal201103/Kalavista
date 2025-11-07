import { useState, useCallback, useEffect } from 'react';
import { StockStatus } from '@/types/shopify';

export interface UseInventoryReturn {
  stockStatus: Map<string, StockStatus>;
  isLoading: boolean;
  error: string | null;
  lowStockThreshold: number;
  
  // Stock checking
  checkStock: (variantId: string) => Promise<number>;
  isInStock: (variantId: string) => boolean;
  isLowStock: (variantId: string) => boolean;
  getStockStatus: (variantId: string) => 'in-stock' | 'low-stock' | 'out-of-stock' | 'unknown';
  getStockMessage: (variantId: string) => string;
  
  // Batch operations
  checkMultipleStock: (variantIds: string[]) => Promise<void>;
  refreshStock: (variantId: string) => Promise<void>;
  
  // Configuration
  setLowStockThreshold: (threshold: number) => void;
  
  // Stock notifications (simulated - would integrate with real notification system)
  subscribeToStockUpdates: (variantId: string, callback: (stock: StockStatus) => void) => void;
  unsubscribeFromStockUpdates: (variantId: string) => void;
}

const DEFAULT_LOW_STOCK_THRESHOLD = 10;

export function useInventory(): UseInventoryReturn {
  const [stockStatus, setStockStatus] = useState<Map<string, StockStatus>>(new Map());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lowStockThreshold, setLowStockThresholdState] = useState(DEFAULT_LOW_STOCK_THRESHOLD);
  const [stockSubscriptions, setStockSubscriptions] = useState<Map<string, (stock: StockStatus) => void>>(new Map());

  const checkStock = useCallback(async (variantId: string): Promise<number> => {
    try {
      setIsLoading(true);
      setError(null);
      
      // For now, simulate stock checking with random data
      // In a real implementation, you would use the Cart API or a different approach
      const quantity = Math.floor(Math.random() * 50) + 1;
      const isAvailable = quantity > 0;
      
      const status: StockStatus = {
        isInStock: isAvailable,
        isLowStock: isAvailable && quantity <= lowStockThreshold,
        quantity,
        message: getStockMessageForQuantity(quantity, isAvailable),
      };
      
      // Update stock status
      setStockStatus(prev => new Map(prev).set(variantId, status));
      
      // Notify subscribers
      const callback = stockSubscriptions.get(variantId);
      if (callback) {
        callback(status);
      }
      
      return quantity;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to check stock';
      setError(errorMessage);
      console.error('Failed to check stock:', err);
      
      // Set unknown status
      const unknownStatus: StockStatus = {
        isInStock: false,
        isLowStock: false,
        quantity: 0,
        message: 'Stock information unavailable',
      };
      
      setStockStatus(prev => new Map(prev).set(variantId, unknownStatus));
      return 0;
    } finally {
      setIsLoading(false);
    }
  }, [lowStockThreshold, stockSubscriptions]);

  const isInStock = useCallback((variantId: string): boolean => {
    const status = stockStatus.get(variantId);
    return status?.isInStock || false;
  }, [stockStatus]);

  const isLowStock = useCallback((variantId: string): boolean => {
    const status = stockStatus.get(variantId);
    return status?.isLowStock || false;
  }, [stockStatus]);

  const getStockStatus = useCallback((variantId: string): 'in-stock' | 'low-stock' | 'out-of-stock' | 'unknown' => {
    const status = stockStatus.get(variantId);
    
    if (!status) return 'unknown';
    if (!status.isInStock) return 'out-of-stock';
    if (status.isLowStock) return 'low-stock';
    return 'in-stock';
  }, [stockStatus]);

  const getStockMessage = useCallback((variantId: string): string => {
    const status = stockStatus.get(variantId);
    return status?.message || 'Stock information unavailable';
  }, [stockStatus]);

  const checkMultipleStock = useCallback(async (variantIds: string[]) => {
    setIsLoading(true);
    try {
      const promises = variantIds.map(id => checkStock(id));
      await Promise.all(promises);
    } catch (error) {
      console.error('Failed to check multiple stock:', error);
    } finally {
      setIsLoading(false);
    }
  }, [checkStock]);

  const refreshStock = useCallback(async (variantId: string) => {
    await checkStock(variantId);
  }, [checkStock]);

  const setLowStockThreshold = useCallback((threshold: number) => {
    setLowStockThresholdState(threshold);
    
    // Re-evaluate all current stock statuses with new threshold
    const updatedStatuses = new Map();
    stockStatus.forEach((status, variantId) => {
      const newStatus: StockStatus = {
        ...status,
        isLowStock: status.isInStock && status.quantity <= threshold,
        message: getStockMessageForQuantity(status.quantity, status.isInStock, threshold),
      };
      updatedStatuses.set(variantId, newStatus);
    });
    
    setStockStatus(updatedStatuses);
  }, [stockStatus]);

  const subscribeToStockUpdates = useCallback((variantId: string, callback: (stock: StockStatus) => void) => {
    setStockSubscriptions(prev => new Map(prev).set(variantId, callback));
    
    // If we already have stock info, call the callback immediately
    const currentStatus = stockStatus.get(variantId);
    if (currentStatus) {
      callback(currentStatus);
    }
  }, [stockStatus]);

  const unsubscribeFromStockUpdates = useCallback((variantId: string) => {
    setStockSubscriptions(prev => {
      const newMap = new Map(prev);
      newMap.delete(variantId);
      return newMap;
    });
  }, []);

  return {
    stockStatus,
    isLoading,
    error,
    lowStockThreshold,
    checkStock,
    isInStock,
    isLowStock,
    getStockStatus,
    getStockMessage,
    checkMultipleStock,
    refreshStock,
    setLowStockThreshold,
    subscribeToStockUpdates,
    unsubscribeFromStockUpdates,
  };
}

// Helper function to generate stock messages
function getStockMessageForQuantity(
  quantity: number, 
  isAvailable: boolean, 
  threshold: number = DEFAULT_LOW_STOCK_THRESHOLD
): string {
  if (!isAvailable || quantity === 0) {
    return 'Out of stock';
  }
  
  if (quantity <= threshold) {
    return `Low stock - only ${quantity} left`;
  }
  
  if (quantity <= 50) {
    return `${quantity} in stock`;
  }
  
  return 'In stock';
}

// Hook for product-specific inventory checking (convenience hook)
export function useProductInventory(variantId: string | null) {
  const inventory = useInventory();
  const [productStock, setProductStock] = useState<StockStatus | null>(null);

  useEffect(() => {
    if (variantId) {
      // Check if we already have stock info
      const existingStatus = inventory.stockStatus.get(variantId);
      if (existingStatus) {
        setProductStock(existingStatus);
      } else {
        // Check stock for this specific product
        inventory.checkStock(variantId);
      }
      
      // Subscribe to updates
      const callback = (stock: StockStatus) => setProductStock(stock);
      inventory.subscribeToStockUpdates(variantId, callback);
      
      return () => {
        inventory.unsubscribeFromStockUpdates(variantId);
      };
    }
  }, [variantId, inventory]);

  return {
    ...inventory,
    productStock,
    isProductInStock: productStock?.isInStock || false,
    isProductLowStock: productStock?.isLowStock || false,
    productStockMessage: productStock?.message || 'Checking stock...',
    productQuantity: productStock?.quantity || 0,
  };
}
