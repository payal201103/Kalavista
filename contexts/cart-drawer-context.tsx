'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { globalCartEvents } from '../lib/global-cart-events';

interface CartDrawerContextType {
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
}

const CartDrawerContext = createContext<CartDrawerContextType | undefined>(undefined);

export function useCartDrawer() {
  const context = useContext(CartDrawerContext);
  if (context === undefined) {
    throw new Error('useCartDrawer must be used within a CartDrawerProvider');
  }
  return context;
}

interface CartDrawerProviderProps {
  children: ReactNode;
}

export function CartDrawerProvider({ children }: CartDrawerProviderProps) {
  const [isOpen, setIsOpen] = useState(false);

  const openDrawer = () => {
    setIsOpen(true);
    globalCartEvents.emit('cart-opened', { reason: 'user-action' });
  };
  
  const closeDrawer = () => {
    setIsOpen(false);
    globalCartEvents.emit('cart-closed', { reason: 'user-action' });
  };
  
  const toggleDrawer = () => {
    if (isOpen) {
      closeDrawer();
    } else {
      openDrawer();
    }
  };

  // Register cart drawer controls with global events system
  useEffect(() => {
    globalCartEvents.registerCartDrawerControls(
      () => setIsOpen(true),
      () => setIsOpen(false)
    );
  }, []);

  return (
    <CartDrawerContext.Provider value={{ isOpen, openDrawer, closeDrawer, toggleDrawer }}>
      {children}
    </CartDrawerContext.Provider>
  );
}
