/**
 * Global Cart Events Manager
 * Handles cart-related events across the entire application
 */

import React from 'react';

type CartEventType = 'item-added' | 'cart-opened' | 'cart-closed' | 'cart-updated';

interface CartEvent {
  type: CartEventType;
  data?: any;
  timestamp: number;
}

class GlobalCartEvents {
  private static instance: GlobalCartEvents;
  private listeners: Map<CartEventType, Set<Function>> = new Map();
  private openCartDrawer: (() => void) | null = null;
  private closeCartDrawer: (() => void) | null = null;

  private constructor() {
    // Initialize event types
    this.listeners.set('item-added', new Set());
    this.listeners.set('cart-opened', new Set());
    this.listeners.set('cart-closed', new Set());
    this.listeners.set('cart-updated', new Set());
  }

  static getInstance(): GlobalCartEvents {
    if (!GlobalCartEvents.instance) {
      GlobalCartEvents.instance = new GlobalCartEvents();
    }
    return GlobalCartEvents.instance;
  }

  /**
   * Register cart drawer controls
   */
  registerCartDrawerControls(openFn: () => void, closeFn: () => void) {
    this.openCartDrawer = openFn;
    this.closeCartDrawer = closeFn;
    console.log('[Global Cart Events] Cart drawer controls registered');
  }

  /**
   * Add event listener
   */
  addEventListener(type: CartEventType, callback: Function) {
    const listeners = this.listeners.get(type);
    if (listeners) {
      listeners.add(callback);
    }
  }

  /**
   * Remove event listener
   */
  removeEventListener(type: CartEventType, callback: Function) {
    const listeners = this.listeners.get(type);
    if (listeners) {
      listeners.delete(callback);
    }
  }

  /**
   * Emit cart event
   */
  emit(type: CartEventType, data?: any) {
    const event: CartEvent = {
      type,
      data,
      timestamp: Date.now()
    };

    console.log(`[Global Cart Events] Emitting ${type}:`, data);

    // Notify all listeners
    const listeners = this.listeners.get(type);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(event);
        } catch (error) {
          console.error(`[Global Cart Events] Error in listener for ${type}:`, error);
        }
      });
    }

    // Handle special cases
    if (type === 'item-added' && this.openCartDrawer) {
      // Auto-open cart drawer when item is added
      setTimeout(() => {
        this.openCartDrawer?.();
        this.emit('cart-opened', { reason: 'item-added', ...data });
      }, 100);
    }
  }

  /**
   * Manually trigger cart drawer open
   */
  openCartDrawerGlobally() {
    if (this.openCartDrawer) {
      this.openCartDrawer();
      this.emit('cart-opened', { reason: 'manual' });
    } else {
      console.warn('[Global Cart Events] Cart drawer open function not registered');
    }
  }

  /**
   * Manually trigger cart drawer close
   */
  closeCartDrawerGlobally() {
    if (this.closeCartDrawer) {
      this.closeCartDrawer();
      this.emit('cart-closed', { reason: 'manual' });
    } else {
      console.warn('[Global Cart Events] Cart drawer close function not registered');
    }
  }

  /**
   * Notify that an item was added to cart
   */
  notifyItemAdded(productId: string, variantId?: string, quantity?: number) {
    this.emit('item-added', {
      productId,
      variantId,
      quantity: quantity || 1
    });
  }

  /**
   * Notify that cart was updated
   */
  notifyCartUpdated(cart: any) {
    this.emit('cart-updated', { cart });
  }
}

// Export singleton instance
export const globalCartEvents = GlobalCartEvents.getInstance();

/**
 * Hook for components to use global cart events
 */
export function useGlobalCartEvents() {
  return {
    addEventListener: (type: CartEventType, callback: Function) => 
      globalCartEvents.addEventListener(type, callback),
    removeEventListener: (type: CartEventType, callback: Function) => 
      globalCartEvents.removeEventListener(type, callback),
    openCartDrawer: () => globalCartEvents.openCartDrawerGlobally(),
    closeCartDrawer: () => globalCartEvents.closeCartDrawerGlobally(),
    notifyItemAdded: (productId: string, variantId?: string, quantity?: number) =>
      globalCartEvents.notifyItemAdded(productId, variantId, quantity),
    notifyCartUpdated: (cart: any) => globalCartEvents.notifyCartUpdated(cart)
  };
}
