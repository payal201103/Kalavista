import { useState, useCallback, useEffect } from 'react';
import { toast } from '@/hooks/use-toast';
import { CustomerOrder, OrderFulfillmentStatus, OrderFinancialStatus } from '@/types/shopify';
import { getCustomerOrder, getCustomerOrders } from '@/lib/shopify/orders';

export interface OrderTrackingInfo {
  trackingNumber: string;
  trackingUrl: string;
  trackingCompany: string;
  status: string;
}

export interface UseOrdersReturn {
  orders: CustomerOrder[];
  currentOrder: CustomerOrder | null;
  isLoading: boolean;
  error: string | null;
  fetchOrders: (customerAccessToken: string) => Promise<void>;
  getOrderById: (orderId: string) => Promise<CustomerOrder | null>;
  trackOrder: (orderId: string) => Promise<OrderTrackingInfo[]>;
  refreshOrders: () => Promise<void>;
  filterOrders: (status?: OrderFulfillmentStatus | OrderFinancialStatus) => CustomerOrder[];
  searchOrders: (query: string) => CustomerOrder[];
}

export function useOrders(): UseOrdersReturn {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [currentOrder, setCurrentOrder] = useState<CustomerOrder | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customerAccessToken, setCustomerAccessToken] = useState<string | null>(null);

  // Get customer access token from storage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('shopify-auth-token');
      setCustomerAccessToken(token);
    }
  }, []);

  const fetchOrders = useCallback(async (accessToken: string) => {
    try {
      setIsLoading(true);
      setError(null);
      setCustomerAccessToken(accessToken);
      
      const customerOrders = await getCustomerOrders(accessToken);
      setOrders(customerOrders);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch orders';
      setError(errorMessage);
      console.error('Failed to fetch orders:', err);
      
      toast({
        title: "Failed to load orders",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getOrderById = useCallback(async (orderId: string): Promise<CustomerOrder | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const order = await getCustomerOrder(orderId);
      setCurrentOrder(order);
      return order;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch order';
      setError(errorMessage);
      console.error('Failed to fetch order:', err);
      
      toast({
        title: "Failed to load order",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const trackOrder = useCallback(async (orderId: string): Promise<OrderTrackingInfo[]> => {
    try {
      setIsLoading(true);
      
      const order = await getCustomerOrder(orderId);
      if (!order || !order.fulfillments) {
        return [];
      }

      const trackingInfo: OrderTrackingInfo[] = [];
      
      order.fulfillments.forEach(fulfillment => {
        if (fulfillment.trackingInfo) {
          fulfillment.trackingInfo.forEach(info => {
            trackingInfo.push({
              trackingNumber: info.number,
              trackingUrl: info.url,
              trackingCompany: fulfillment.trackingCompany || 'Unknown',
              status: order.fulfillmentStatus,
            });
          });
        }
        
        if (fulfillment.trackingUrls) {
          fulfillment.trackingUrls.forEach((url, index) => {
            trackingInfo.push({
              trackingNumber: `Track-${index + 1}`,
              trackingUrl: url,
              trackingCompany: fulfillment.trackingCompany || 'Unknown',
              status: order.fulfillmentStatus,
            });
          });
        }
      });

      return trackingInfo;
    } catch (err) {
      console.error('Failed to track order:', err);
      toast({
        title: "Failed to track order",
        description: "Could not retrieve tracking information",
        variant: "destructive",
      });
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    if (customerAccessToken) {
      await fetchOrders(customerAccessToken);
    }
  }, [customerAccessToken, fetchOrders]);

  const filterOrders = useCallback((status?: OrderFulfillmentStatus | OrderFinancialStatus): CustomerOrder[] => {
    if (!status) return orders;
    
    return orders.filter(order => 
      order.fulfillmentStatus === status || order.financialStatus === status
    );
  }, [orders]);

  const searchOrders = useCallback((query: string): CustomerOrder[] => {
    if (!query.trim()) return orders;
    
    const lowercaseQuery = query.toLowerCase();
    
    return orders.filter(order =>
      order.orderNumber.toString().includes(lowercaseQuery) ||
      order.name.toLowerCase().includes(lowercaseQuery) ||
      order.email.toLowerCase().includes(lowercaseQuery) ||
      order.lineItems.edges.some(({ node: item }) =>
        item.title.toLowerCase().includes(lowercaseQuery) ||
        item.variant?.product?.title.toLowerCase().includes(lowercaseQuery)
      )
    );
  }, [orders]);

  return {
    orders,
    currentOrder,
    isLoading,
    error,
    fetchOrders,
    getOrderById,
    trackOrder,
    refreshOrders,
    filterOrders,
    searchOrders,
  };
}
