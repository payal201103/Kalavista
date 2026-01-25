'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { ButtonProps } from '@/components/ui/button';

interface DownloadReceiptButtonProps extends Omit<ButtonProps, 'onClick' | 'disabled'> {
  orderId: string;
  orderName: string;
  orderKey?: string;
  statusUrl?: string;
  disabled?: boolean;
}

export default function DownloadReceiptButton({
  orderId,
  orderName,
  orderKey,
  statusUrl,
  children,
  ...buttonProps
}: DownloadReceiptButtonProps) {
  const searchParams = useSearchParams();
  const [isDownloadingReceipt, setIsDownloadingReceipt] = useState(false);

  const handleDownloadReceipt = async () => {
    setIsDownloadingReceipt(true);
    try {
      let customerAccessToken: string | null = null;
      if (typeof window !== 'undefined') {
        try {
          customerAccessToken = localStorage.getItem('shopify-customer-token');
        } catch (error) {
          
          console.warn('Failed to get customer token from localStorage:', error);
        }
      }

      if (!customerAccessToken) {
        alert('Please log in to download receipt');
        setIsDownloadingReceipt(false);
        return;
      }

      // Use orderKey from props or from URL search params
      const key = orderKey || searchParams.get('key') || '';
      const response = await fetch(`/api/order/${orderId}/receipt${key ? `?key=${key}` : ''}`, {
        headers: {
          'Authorization': `Bearer ${customerAccessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to generate receipt');
      }

      // Get the blob and create download link
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${orderName}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading receipt:', error);
      alert('Failed to download receipt. Please try again.');
    } finally {
      setIsDownloadingReceipt(false);
    }
  };

  return (
    <Button
      {...buttonProps}
      onClick={handleDownloadReceipt}
      disabled={isDownloadingReceipt || buttonProps.disabled}
    >
      <Download className="h-4 w-4 mr-2" />
      {children || (isDownloadingReceipt ? 'Downloading...' : 'Download Receipt')}
    </Button>
  );
}

