import { NextRequest, NextResponse } from 'next/server';
import { shopifyFetch } from '@/lib/shopify/client';
import { GET_DISCOUNT_CODE_QUERY } from '@/lib/shopify/queries';

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code) {
      return NextResponse.json({ error: 'Discount code is required' }, { status: 400 });
    }

    // Query for discount code
    const discountResponse = await shopifyFetch({
      query: GET_DISCOUNT_CODE_QUERY,
      variables: { 
        code: `code:${code}` 
      },
      cache: 'no-store'
    });

    const discountNodes = (discountResponse.data as any)?.discountCodeNodes?.nodes || [];
    
    if (discountNodes.length === 0) {
      return NextResponse.json({ 
        valid: false, 
        error: 'Invalid discount code' 
      }, { status: 404 });
    }

    const discountNode = discountNodes[0];
    const discount = discountNode.codeDiscount;

    // Check if discount is active
    const now = new Date();
    const startsAt = discount.startsAt ? new Date(discount.startsAt) : null;
    const endsAt = discount.endsAt ? new Date(discount.endsAt) : null;

    if (discount.status !== 'ACTIVE') {
      return NextResponse.json({ 
        valid: false, 
        error: 'Discount code is not active' 
      }, { status: 400 });
    }

    if (startsAt && now < startsAt) {
      return NextResponse.json({ 
        valid: false, 
        error: 'Discount code is not yet active' 
      }, { status: 400 });
    }

    if (endsAt && now > endsAt) {
      return NextResponse.json({ 
        valid: false, 
        error: 'Discount code has expired' 
      }, { status: 400 });
    }

    return NextResponse.json({
      valid: true,
      discount: {
        id: discountNode.id,
        code: code,
        title: discount.title,
        summary: discount.summary,
        status: discount.status,
        startsAt: discount.startsAt,
        endsAt: discount.endsAt
      }
    });

  } catch (error) {
    console.error('Discount validation error:', error);
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}
