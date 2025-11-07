import { NextRequest, NextResponse } from 'next/server';

const SHOPIFY_ADMIN_ACCESS_TOKEN = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
const SHOPIFY_DOMAIN = process.env.NEXT_PUBLIC_DOMAIN_NAME;
const API_VERSION = process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION;

if (!SHOPIFY_ADMIN_ACCESS_TOKEN || !SHOPIFY_DOMAIN || !API_VERSION) {
  throw new Error('Missing required Shopify environment variables');
}

const shopifyAdminFetch = async (query: string, variables?: any) => {
  const response = await fetch(`https://${SHOPIFY_DOMAIN}/admin/api/${API_VERSION}/graphql.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': SHOPIFY_ADMIN_ACCESS_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  
  if (data.errors) {
    console.error('GraphQL errors:', data.errors);
    throw new Error(`GraphQL error: ${data.errors[0]?.message || 'Unknown error'}`);
  }

  return data;
};

const GET_ORDER_QUERY = `
  query getOrder($id: ID!) {
    order(id: $id) {
      id
      name
      email
      phone
      createdAt
      totalPriceSet {
        shopMoney {
          amount
          currencyCode
        }
      }
      totalTaxSet {
        shopMoney {
          amount
          currencyCode
        }
      }
      totalDiscountsSet {
        shopMoney {
          amount
          currencyCode
        }
      }
      currencyCode
      displayFulfillmentStatus
      displayFinancialStatus
      lineItems(first: 50) {
        edges {
          node {
            id
            title
            quantity
            image {
              url
              altText
            }
            variant {
              id
              title
              sku
              price
              product {
                id
                title
                handle
              }
            }
            originalUnitPriceSet {
              shopMoney {
                amount
                currencyCode
              }
            }
          }
        }
      }
      shippingAddress {
        firstName
        lastName
        address1
        address2
        city
        provinceCode
        countryCodeV2
        zip
        phone
        company
      }
      billingAddress {
        firstName
        lastName
        address1
        address2
        city
        provinceCode
        countryCodeV2
        zip
        phone
        company
      }
      customer {
        id
        firstName
        lastName
        email
      }
    }
  }
`;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: orderId } = await params;
    
    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    // Convert numeric ID to GID format for Shopify API
    const formattedOrderId = orderId.startsWith('gid://shopify/Order/') 
      ? orderId 
      : `gid://shopify/Order/${orderId}`;

    console.log('Fetching order with ID:', formattedOrderId);

    const data = await shopifyAdminFetch(GET_ORDER_QUERY, {
      id: formattedOrderId
    });

    if (!data.data?.order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const order = data.data.order;
    
    // Transform the response to match the expected format
    const transformedOrder = {
      id: order.id,
      name: order.name,
      email: order.email,
      phone: order.phone,
      createdAt: order.createdAt,
      totalPrice: {
        amount: order.totalPriceSet.shopMoney.amount,
        currencyCode: order.totalPriceSet.shopMoney.currencyCode,
      },
      totalTax: {
        amount: order.totalTaxSet.shopMoney.amount,
        currencyCode: order.totalTaxSet.shopMoney.currencyCode,
      },
      totalDiscounts: {
        amount: order.totalDiscountsSet.shopMoney.amount,
        currencyCode: order.totalDiscountsSet.shopMoney.currencyCode,
      },
      currencyCode: order.currencyCode,
      displayFulfillmentStatus: order.displayFulfillmentStatus,
      financialStatus: order.displayFinancialStatus,
      lineItems: order.lineItems.edges.map((edge: any) => ({
        id: edge.node.id,
        title: edge.node.title,
        quantity: edge.node.quantity,
        variant: {
          id: edge.node.variant.id,
          title: edge.node.variant.title,
          sku: edge.node.variant.sku,
          price: edge.node.variant.price,
          image: edge.node.image ? {
            url: edge.node.image.url,
            altText: edge.node.image.altText,
          } : null,
          product: edge.node.variant.product ? {
            id: edge.node.variant.product.id,
            title: edge.node.variant.product.title,
            handle: edge.node.variant.product.handle,
          } : null,
        },
        originalUnitPriceSet: {
          shopMoney: {
            amount: edge.node.originalUnitPriceSet.shopMoney.amount,
            currencyCode: edge.node.originalUnitPriceSet.shopMoney.currencyCode,
          },
        },
      })),
      shippingAddress: order.shippingAddress,
      billingAddress: order.billingAddress,
      customer: order.customer,
    };

    return NextResponse.json(transformedOrder);
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order data' },
      { status: 500 }
    );
  }
}
