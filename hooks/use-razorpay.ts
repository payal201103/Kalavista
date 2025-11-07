import { useEffect, useState } from 'react';
import type { RazorpayOptions, RazorpayResponse } from '@/types/razorpay';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface UseRazorpayReturn {
  isLoaded: boolean;
  createOrder: (options: Omit<RazorpayOptions, 'key'>) => void;
  isLoading: boolean;
}

export const useRazorpay = (): UseRazorpayReturn => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Load Razorpay script
    const loadRazorpayScript = () => {
      return new Promise((resolve) => {
        if (window.Razorpay) {
          setIsLoaded(true);
          resolve(true);
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => {
          setIsLoaded(true);
          resolve(true);
        };
        script.onerror = () => {
          console.error('Failed to load Razorpay script');
          resolve(false);
        };
        document.body.appendChild(script);
      });
    };

    loadRazorpayScript();
  }, []);

  const createOrder = (options: Omit<RazorpayOptions, 'key'>) => {
    if (!window.Razorpay) {
      console.error('Razorpay SDK not loaded');
      return;
    }

    if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
      console.error('Razorpay key not found');
      return;
    }

    setIsLoading(true);

    const razorpayOptions: RazorpayOptions = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      ...options,
      handler: (response: RazorpayResponse) => {
        setIsLoading(false);
        options.handler(response);
      },
      modal: {
        ...options.modal,
        ondismiss: () => {
          setIsLoading(false);
          options.modal?.ondismiss?.();
        },
      },
    };

    const razorpay = new window.Razorpay(razorpayOptions);
    razorpay.open();
  };

  return {
    isLoaded,
    createOrder,
    isLoading,
  };
};
