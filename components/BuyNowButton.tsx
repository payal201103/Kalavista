'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/use-cart';
import { ShoppingBag } from 'lucide-react';

interface BuyNowButtonProps {
    variantId: string | null;
    productId?: string;
    quantity?: number;
    isCustomTailored?: boolean;
    customSize?: string;
    disabled?: boolean;
}

export default function BuyNowButton({
    variantId,
    productId,
    quantity = 1,
    isCustomTailored = false,
    customSize,
    disabled = false
}: BuyNowButtonProps) {
    const { addItem, isAddingToCart } = useCart();
    const router = useRouter();
    const [processing, setProcessing] = useState(false);

    const isDisabled = disabled || isAddingToCart || processing;

    const handleBuyNow = async () => {
        if (isDisabled) return;

        try {
            setProcessing(true);
            // Use variantId if available, otherwise fallback to productId
            const idToUse = variantId || productId;

            if (!idToUse) {
                console.error('No variant ID or product ID provided');
                return;
            }

            // Store custom tailoring info in localStorage if applicable
            if (isCustomTailored) {
                const customTailoringKey = `custom-tailoring-${idToUse}`;
                localStorage.setItem(customTailoringKey, JSON.stringify({
                    isCustomTailored: true,
                    customSize: customSize || 'CUSTOM TAILORED',
                    timestamp: Date.now()
                }));
            }

            await addItem(idToUse, quantity);
            // Redirect to checkout page after adding item
            router.push('/checkout');
        } catch (error) {
            console.error('Error during Buy Now:', error);
        } finally {
            setProcessing(false);
        }
    };

    return (
        <button
            onClick={handleBuyNow}
            disabled={isDisabled}
            className={`flex-1 h-12 px-6 rounded-full font-semibold flex items-center justify-center gap-2 transition ${isDisabled
                    ? "bg-[#323232]/20 text-gray-400 cursor-not-allowed opacity-50"
                    : "bg-[#323232] text-white hover:bg-[#323232]/90"
                }`}
        >
            <ShoppingBag className="h-5 w-5" />
            {processing ? "Processing..." : isDisabled && disabled ? "Sold Out" : "Buy Now"}
        </button>
    );
}