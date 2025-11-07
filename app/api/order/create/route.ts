import { NextRequest, NextResponse } from 'next/server';
import { shopifyAdminFetch } from '@/lib/shopify/client';
import { CREATE_ORDER_MUTATION } from '@/lib/shopify/queries';

interface OrderInput {
  email: string;
  lineItems: Array<{
    variantId: string;
    quantity: number;
  }>;
  shippingAddress: {
    firstName: string;
    lastName: string;
    company?: string;
    address1: string;
    address2?: string;
    city: string;
    province: string;
    country: string;
    zip: string;
    phone?: string;
  };
  billingAddress?: {
    firstName: string;
    lastName: string;
    company?: string;
    address1: string;
    address2?: string;
    city: string;
    province: string;
    country: string;
    zip: string;
    phone?: string;
  };
  discountCodes?: Array<{
    code: string;
    percentage?: number;
  }>;
  customAttributes?: Array<{
    key: string;
    value: string;
  }>;
  paymentDetails: {
    paymentMethod: string;
    transactionId: string;
    amount: string;
    currencyCode: string;
  };
}

export async function POST(request: NextRequest) {
  try {
    const orderData: OrderInput = await request.json();

    const {
      email,
      lineItems,
      shippingAddress,
      billingAddress,
      discountCodes = [],
      customAttributes = [],
      paymentDetails
    } = orderData;

    if (!email || !lineItems.length || !shippingAddress || !paymentDetails) {
      return NextResponse.json({ 
        error: 'Missing required fields: email, lineItems, shippingAddress, paymentDetails' 
      }, { status: 400 });
    }

    // Prepare discount code (only one discount code is supported in the new API)
    const discountCode = discountCodes && discountCodes.length > 0 ? {
      itemPercentageDiscountCode: {
        code: discountCodes[0].code,
        percentage: discountCodes[0].percentage || 10 // Use provided percentage or default to 10%
      }
    } : undefined;

    // Create order input using the new API structure
    const orderCreateInput: any = {
      email,
      lineItems,
      shippingAddress: {
        ...shippingAddress,
        countryCode: shippingAddress.country,
        provinceCode: shippingAddress.province
      },
      billingAddress: billingAddress ? {
        ...billingAddress,
        countryCode: billingAddress.country,
        provinceCode: billingAddress.province
      } : {
        ...shippingAddress,
        countryCode: shippingAddress.country,
        provinceCode: shippingAddress.province
      },
      customAttributes: [
        ...customAttributes,
        {
          key: 'payment_method',
          value: paymentDetails.paymentMethod
        },
        {
          key: 'transaction_id',
          value: paymentDetails.transactionId
        },
        {
          key: 'payment_amount',
          value: paymentDetails.amount
        },
        {
          key: 'currency_code',
          value: paymentDetails.currencyCode
        }
      ],
      tags: ['custom-checkout', 'frontend-order']
    };

    // Add discount codes if provided
    if (discountCodes && discountCodes.length > 0) {
      orderCreateInput.discountCodes = discountCodes.map(dc => dc.code);
    }

    // For now, let's not use options to avoid GraphQL errors
    // const orderOptions = {
    //   sendReceipt: true,
    //   sendFulfillmentReceipt: false
    // };

    console.log('Creating order with input:', JSON.stringify({ order: orderCreateInput }, null, 2));

    // Create order via Shopify Admin API (without options for now)
    const orderResponse = await shopifyAdminFetch({
      query: CREATE_ORDER_MUTATION,
      variables: { 
        order: orderCreateInput
      },
      cache: 'no-store'
    });



    if ((orderResponse.data as any)?.orderCreate?.userErrors?.length > 0) {
      return NextResponse.json({
        error: 'Order creation failed',
        details: (orderResponse.data as any).orderCreate.userErrors
      }, { status: 400 });
    }

    const order = (orderResponse.data as any)?.orderCreate?.order;

    if (!order) {
      return NextResponse.json({ 
        error: 'Failed to create order' 
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        name: order.name,
        email: order.email,
        phone: order.phone,
        totalPrice: order.totalPriceSet?.shopMoney,
        totalTax: order.totalTaxSet?.shopMoney,
        totalDiscounts: order.totalDiscountsSet?.shopMoney,
        lineItems: order.lineItems?.nodes || [],
        discountCodes: order.discountCodes || [],
        discountApplications: order.discountApplications?.nodes || [],
        shippingAddress: order.shippingAddress,
        billingAddress: order.billingAddress,
        fulfillmentStatus: order.displayFulfillmentStatus,
        financialStatus: order.displayFinancialStatus,
        createdAt: order.createdAt,
        currencyCode: order.currencyCode,
        customer: order.customer
      }
    });

  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}
