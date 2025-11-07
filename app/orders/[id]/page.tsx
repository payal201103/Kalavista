import OrderDetailsClient from './order-details-client';

// Generate static params for static export
export async function generateStaticParams() {
  return [
    { id: 'demo-order-001' },
    { id: 'demo-order-002' },
  ];
}

interface OrderDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const { id } = await params;
  return <OrderDetailsClient orderId={id} />;
}

