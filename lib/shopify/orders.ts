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
