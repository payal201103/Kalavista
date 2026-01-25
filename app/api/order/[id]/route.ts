import { NextRequest, NextResponse } from 'next/server';
import { shopifyFetch } from '@/lib/shopify/client';
import { GET_ORDER_QUERY, CUSTOMER_QUERY } from '@/lib/shopify/queries';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: orderId } = await params;
    const requestedOrderNumber = parseInt(orderId, 10);

    if (isNaN(requestedOrderNumber)) {
      return NextResponse.json(
        { error: 'Invalid order ID. Expected numeric order number.' },
        { status: 400 }
      );
    }

    // Get key from query string (for status URL, not for GID)
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    // Get customer access token from Authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication required. Please provide customer access token.' },
        { status: 401 }
      );
    }

    const customerAccessToken = authHeader.replace('Bearer ', '');
    let orderEdge: {
      node: {
        id: string;
        orderNumber: number;
      };
    } | null = null;

    if (!key) {
      // First, find the order in the customer's orders list to get the GID
      const customerResult = await shopifyFetch<{
        customer: {
          orders: {
            edges: Array<{
              node: {
                id: string;
                orderNumber: number;
              };
            }>;
          };
        } | null;
      }>({
        query: CUSTOMER_QUERY,
        variables: { customerAccessToken },
        cache: 'no-store',
      });

      if (!customerResult.data.customer) {
        return NextResponse.json(
          { error: 'Customer not found' },
          { status: 404 }
        );
      }

      // Find the order by order number
      orderEdge = customerResult.data.customer.orders.edges.find(
        edge => edge.node.id.split("/").pop()?.split("?")[0] === orderId
      ) || null;

      if (!orderEdge) {
        return NextResponse.json(
          { error: 'Order not found in your account' },
          { status: 404 }
        );
      }
    }

    // Now fetch full order details using the GID from the customer's orders
    const orderResult = await shopifyFetch<{
      node: {
        id: string;
        name: string;
        orderNumber: number;
        email: string;
        phone: string | null;
        processedAt: string;
        fulfillmentStatus: string;
        financialStatus: string;
        totalPrice: {
          amount: string;
          currencyCode: string;
        };
        subtotalPrice: {
          amount: string;
          currencyCode: string;
        };
        totalTax: {
          amount: string;
          currencyCode: string;
        };
        totalShippingPrice: {
          amount: string;
          currencyCode: string;
        };
        totalRefunded: {
          amount: string;
          currencyCode: string;
        };
        currencyCode: string;
        lineItems: {
          edges: Array<{
            node: {
              id: string;
              title: string;
              quantity: number;
              variant: {
                id: string;
                title: string;
                price: {
                  amount: string;
                  currencyCode: string;
                };
                image: {
                  id: string;
                  url: string;
                  altText: string | null;
                } | null;
                product: {
                  id: string;
                  title: string;
                  handle: string;
                  images: {
                    edges: Array<{
                      node: {
                        id: string;
                        url: string;
                        altText: string | null;
                      };
                    }>;
                  };
                };
              };
              originalTotalPrice: {
                amount: string;
                currencyCode: string;
              };
              discountedTotalPrice: {
                amount: string;
                currencyCode: string;
              };
            };
          }>;
        };
        shippingAddress: {
          firstName: string;
          lastName: string;
          company: string | null;
          address1: string;
          address2: string | null;
          city: string;
          province: string;
          country: string;
          zip: string;
          phone: string | null;
        } | null;
        billingAddress: {
          firstName: string;
          lastName: string;
          company: string | null;
          address1: string;
          address2: string | null;
          city: string;
          province: string;
          country: string;
          zip: string;
          phone: string | null;
        } | null;
        statusUrl: string;
      } | null;
    }>({
      query: GET_ORDER_QUERY,
      variables: { id: orderEdge?.node.id || `gid://shopify/Order/${orderId}?key=${key}` },
      cache: 'no-store',
    });

    if (!orderResult.data.node) {
      return NextResponse.json(
        { error: 'Order details not found' },
        { status: 404 }
      );
    }

    const order = orderResult.data.node;

    console.log('Fetched order details for order number:', order);

    // Transform to match the format expected by the client
    const orderData = {
      id: order.id,
      name: order.name,
      orderNumber: order.orderNumber,
      email: order.email,
      phone: order.phone || '',
      createdAt: order.processedAt,
      totalPrice: order.totalPrice,
      totalTax: order.totalTax,
      totalDiscounts: {
        amount: '0.00',
        currencyCode: order.currencyCode,
      },
      totalShippingPrice: order.totalShippingPrice,
      shippingAddress: order.shippingAddress ? {
        firstName: order.shippingAddress.firstName,
        lastName: order.shippingAddress.lastName,
        address1: order.shippingAddress.address1,
        address2: order.shippingAddress.address2 || '',
        city: order.shippingAddress.city,
        provinceCode: order.shippingAddress.province || '',
        countryCodeV2: order.shippingAddress.country || '',
        zip: order.shippingAddress.zip,
        phone: order.shippingAddress.phone || '',
        company: order.shippingAddress.company || '',
      } : null,
      billingAddress: order.billingAddress ? {
        firstName: order.billingAddress.firstName,
        lastName: order.billingAddress.lastName,
        address1: order.billingAddress.address1,
        address2: order.billingAddress.address2 || '',
        city: order.billingAddress.city,
        provinceCode: order.billingAddress.province || '',
        countryCodeV2: order.billingAddress.country || '',
        zip: order.billingAddress.zip,
        phone: order.billingAddress.phone || '',
        company: order.billingAddress.company || '',
      } : null,
      lineItems: order.lineItems.edges.map(edge => ({
        id: edge.node.id,
        title: edge.node.title,
        quantity: edge.node.quantity,
        variant: {
          id: edge.node?.variant?.id,
          title: edge.node?.variant?.title,
          price: edge.node?.variant?.price.amount,
          image: edge.node?.variant?.image ? {
            url: edge.node?.variant?.image.url,
            altText: edge.node?.variant?.image.altText || '',
          } : undefined,
          product: {
            id: edge.node?.variant?.product.id,
            title: edge.node?.variant?.product.title,
            handle: edge.node?.variant?.product.handle,
          },
        },
        originalUnitPriceSet: {
          shopMoney: {
            amount: edge.node.originalTotalPrice.amount,
            currencyCode: edge.node.originalTotalPrice.currencyCode,
          },
        },
      })),
      currencyCode: order.currencyCode,
      fulfillmentStatus: order.fulfillmentStatus,
      financialStatus: order.financialStatus,
      statusUrl: order.statusUrl,
    };

    return NextResponse.json(orderData);
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch order',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

