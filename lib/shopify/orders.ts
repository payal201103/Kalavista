import { shopifyAdminFetch } from './client';
import { CREATE_DRAFT_ORDER_MUTATION, COMPLETE_DRAFT_ORDER_MUTATION } from './queries';

interface CreateOrderInput {
  cart: any;
  email: string;
  shippingAddress: {
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    state: string;
    zip: string;
    phone?: string;
    country?: string;
  };
  billingAddress?: {
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    state: string;
    zip: string;
    phone?: string;
    country?: string;
  };
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
}

export async function createOrderFromCart(input: CreateOrderInput) {

  const { cart, email, shippingAddress, billingAddress, razorpayOrderId, razorpayPaymentId } = input;

  // Prepare line items for draft order
  const lineItems = cart.lines.edges.map((edge: any) => {
    const line = edge.node;
    const variantId = line.merchandise.id;
    return {
      variantId: variantId,
      quantity: line.quantity,
      originalUnitPrice: line.merchandise.price.amount,
      requiresShipping: true,
    };
  });

  // Prepare shipping address
  const shippingAddressInput = {
    firstName: shippingAddress.firstName,
    lastName: shippingAddress.lastName,
    address1: shippingAddress.address,
    city: shippingAddress.city,
    province: shippingAddress.state,
    zip: shippingAddress.zip,
    phone: shippingAddress.phone || '',
    country: shippingAddress.country || 'IN',
  };

  // Prepare billing address (use shipping if not provided)
  const billingAddressInput = billingAddress ? {
    firstName: billingAddress.firstName,
    lastName: billingAddress.lastName,
    address1: billingAddress.address,
    city: billingAddress.city,
    province: billingAddress.state,
    zip: billingAddress.zip,
    phone: billingAddress.phone || '',
    country: billingAddress.country || 'IN',
  } : shippingAddressInput;

  // Calculate totals from cart
  const subtotal = parseFloat(cart.estimatedCost.subtotalAmount.amount);
  const tax = parseFloat(cart.estimatedCost.totalTaxAmount?.amount || '0');
  const total = parseFloat(cart.estimatedCost.totalAmount.amount);
  const calculatedShipping = Math.max(0, total - subtotal - tax);

  // Prepare tags
  const tags: string[] = ['razorpay', 'website'];
  if (razorpayOrderId) tags.push(razorpayOrderId);

  // Create draft order input
  const draftOrderInput: any = {
    email: email,
    lineItems: lineItems,
    shippingAddress: shippingAddressInput,
    billingAddress: billingAddressInput,
    useCustomerDefaultAddress: false,
    tags: tags,
    sourceName: 'website',
    note: (() => {
      let note = razorpayOrderId 
        ? `Payment via Razorpay. Order ID: ${razorpayOrderId}, Payment ID: ${razorpayPaymentId || 'N/A'}`
        : 'Order placed via custom checkout';
      return note;
    })(),
    shippingLine: {
      title: 'Standard Shipping',
      price: calculatedShipping > 0 ? calculatedShipping.toFixed(2) : '0.00',
    },
  };

  // Create draft order
    const createResult = await shopifyAdminFetch<{
      draftOrderCreate: {
        userErrors: { message: string }[];
        draftOrder: { id: string };
      };
    }>({
      query: CREATE_DRAFT_ORDER_MUTATION,
      variables: { input: draftOrderInput },
    });
    if (createResult.data.draftOrderCreate.userErrors.length > 0) {
      const errorMessage = createResult.data.draftOrderCreate.userErrors
        .map((err: any) => err.message)
        .join(', ');
      throw new Error(`Failed to create draft order: ${errorMessage}`);
    }
    const draftOrderId = createResult.data.draftOrderCreate.draftOrder.id;
  
    // Complete the draft order (mark as paid)
    const completeResult = await shopifyAdminFetch<{
      draftOrderComplete: {
        userErrors: { message: string }[];
        draftOrder: { order: any };
      };
    }>({
      query: COMPLETE_DRAFT_ORDER_MUTATION,
      variables: { 
        id: draftOrderId,
        paymentPending: false,
      },
    });
    if (completeResult.data.draftOrderComplete.userErrors.length > 0) {
      const errorMessage = completeResult.data.draftOrderComplete.userErrors
        .map((err: any) => err.message)
        .join(', ');
      throw new Error(`Failed to complete draft order: ${errorMessage}`);
    }
    const order = completeResult.data.draftOrderComplete.draftOrder.order;
  if (!order) {
    throw new Error('Order was not created after completing draft order');
  }
  const orderNumber = parseInt(order.legacyResourceId, 10);
  const currencyCode = cart.estimatedCost.totalAmount.currencyCode;
  return {
    id: order.id,
    name: order.name,
    orderNumber: orderNumber,
    email: email,
    phone: shippingAddress.phone || '',
    createdAt: new Date().toISOString(),
    totalPrice: {
      amount: total.toFixed(2),
      currencyCode: currencyCode,
    },
    totalTax: {
      amount: tax.toFixed(2),
      currencyCode: currencyCode,
    },
    totalDiscounts: {
      amount: '0.00',
      currencyCode: currencyCode,
    },
    shippingAddress: {
      firstName: shippingAddress.firstName,
      lastName: shippingAddress.lastName,
      address1: shippingAddress.address,
      address2: '',
      city: shippingAddress.city,
      provinceCode: shippingAddress.state || '',
      countryCodeV2: shippingAddress.country || 'IN',
      zip: shippingAddress.zip,
      phone: shippingAddress.phone || '',
      company: '',
    },
    billingAddress: {
      firstName: billingAddress?.firstName || shippingAddress.firstName,
      lastName: billingAddress?.lastName || shippingAddress.lastName,
      address1: billingAddress?.address || shippingAddress.address,
      address2: '',
      city: billingAddress?.city || shippingAddress.city,
      provinceCode: billingAddress?.state || shippingAddress.state || '',
      countryCodeV2: billingAddress?.country || shippingAddress.country || 'IN',
      zip: billingAddress?.zip || shippingAddress.zip,
      phone: billingAddress?.phone || shippingAddress.phone || '',
      company: '',
    },
    lineItems: cart.lines.edges.map((edge: any) => {
      const line = edge.node;
      const variant = line.merchandise;
      return {
        id: line.id,
        title: variant.product?.title || variant.title,
        quantity: line.quantity,
        variant: {
          id: variant.id,
          title: variant.title,
          price: variant.price.amount,
          image: variant.image ? {
            url: variant.image.url,
            altText: variant.image.altText || '',
          } : undefined,
          product: {
            id: variant.product?.id || '',
            title: variant.product?.title || variant.title,
            handle: variant.product?.handle || '',
          },
        },
        originalUnitPriceSet: {
          shopMoney: {
            amount: variant.price.amount,
            currencyCode: variant.price.currencyCode,
          },
        },
      };
    }),
    currencyCode: currencyCode,
    fulfillmentStatus: 'UNFULFILLED',
    financialStatus: 'PAID',
  };
}
import { shopifyFetch } from './client';
import { GET_ORDER_QUERY } from './queries';
import { CustomerOrder } from '@/types/shopify';

export async function getCustomerOrder(orderId: string): Promise<CustomerOrder> {
  const result = await shopifyFetch<{
    node: CustomerOrder;
  }>({
    query: GET_ORDER_QUERY,
    variables: { id: orderId },
    cache: 'no-store',
  });

  if (!result.data.node) {
    throw new Error('Order not found');
  }

  return result.data.node;
}

export async function getCustomerOrders(customerAccessToken: string): Promise<CustomerOrder[]> {
  // Note: This uses the customer query to get orders
  const result = await shopifyFetch<{
    customer: {
      orders: {
        edges: Array<{
          node: CustomerOrder;
        }>;
      };
    };
  }>({
    query: `
      query getCustomerOrders($customerAccessToken: String!) {
        customer(customerAccessToken: $customerAccessToken) {
          orders(first: 50, sortKey: PROCESSED_AT, reverse: true) {
            edges {
              node {
                id
                name
                orderNumber
                email
                phone
                processedAt
                fulfillmentStatus
                financialStatus
                cancelledAt
                cancelReason
                totalPrice {
                  amount
                  currencyCode
                }
                subtotalPrice {
                  amount
                  currencyCode
                }
                totalTax {
                  amount
                  currencyCode
                }
                totalShippingPrice {
                  amount
                  currencyCode
                }
                totalRefunded {
                  amount
                  currencyCode
                }
                currencyCode
                lineItems(first: 250) {
                  edges {
                    node {
                      title
                      quantity
                      variant {
                        id
                        title
                        price {
                          amount
                          currencyCode
                        }
                        product {
                          id
                          title
                          handle
                          images(first: 1) {
                            edges {
                              node {
                                id
                                url
                                altText
                                width
                                height
                              }
                            }
                          }
                        }
                        selectedOptions {
                          name
                          value
                        }
                        image {
                          id
                          url
                          altText
                          width
                          height
                        }
                      }
                      originalTotalPrice {
                        amount
                        currencyCode
                      }
                      discountedTotalPrice {
                        amount
                        currencyCode
                      }
                    }
                  }
                }
                discountApplications(first: 10) {
                  edges {
                    node {
                      allocationMethod
                      targetSelection
                      targetType
                      ... on DiscountCodeApplication {
                        code
                        applicable
                      }
                      ... on AutomaticDiscountApplication {
                        title
                      }
                    }
                  }
                }
                shippingAddress {
                  id
                  firstName
                  lastName
                  company
                  address1
                  address2
                  city
                  province
                  country
                  zip
                  phone
                }
                billingAddress {
                  id
                  firstName
                  lastName
                  company
                  address1
                  address2
                  city
                  province
                  country
                  zip
                  phone
                }
                fulfillments(first: 10) {
                  trackingCompany
                  trackingInfo {
                    number
                    url
                  }
                  trackingUrls
                }
                statusUrl
              }
            }
          }
        }
      }
    `,
    variables: { customerAccessToken },
    cache: 'no-store',
  });

  if (!result.data.customer) {
    throw new Error('Customer not found');
  }

  return result.data.customer.orders.edges.map(edge => edge.node);
}

export async function getOrderTrackingInfo(orderId: string) {
  const order = await getCustomerOrder(orderId);
  
  const trackingInfo = order.fulfillments?.map(fulfillment => ({
    trackingCompany: fulfillment.trackingCompany,
    trackingInfo: fulfillment.trackingInfo,
    trackingUrls: fulfillment.trackingUrls,
  })) || [];

  return trackingInfo;
}
