"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

interface CartNotification {
    show: boolean;
    productName?: string;
}

interface CartNotificationContextType {
    notification: CartNotification;
    showNotification: (productName: string) => void;
    hideNotification: () => void;
}

const CartNotificationContext = createContext<CartNotificationContextType | undefined>(
    undefined
);

export function CartNotificationProvider({ children }: { children: React.ReactNode }) {
    const [notification, setNotification] = useState<CartNotification>({
        show: false,
    });

    const showNotification = useCallback((productName: string) => {
        setNotification({ show: true, productName });

        // Auto-hide after 3 seconds
        setTimeout(() => {
            setNotification({ show: false });
        }, 3000);
    }, []);

    const hideNotification = useCallback(() => {
        setNotification({ show: false });
    }, []);

    return (
        <CartNotificationContext.Provider
            value={{ notification, showNotification, hideNotification }}
        >
            {children}
        </CartNotificationContext.Provider>
    );
}

export function useCartNotification() {
    const context = useContext(CartNotificationContext);
    if (!context) {
        throw new Error(
            "useCartNotification must be used within CartNotificationProvider"
        );
    }
    return context;
}