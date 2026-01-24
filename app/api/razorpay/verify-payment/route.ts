import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getCart } from '@/lib/shopify/cart';
import { createOrderFromCart } from '@/lib/shopify/orders';

const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

export async function POST(request: NextRequest) {
  try {
    if (!RAZORPAY_KEY_SECRET) {
      return NextResponse.json(
        { error: 'Razorpay secret not configured' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      cartId,
      email,
      shippingAddress,
      billingAddress,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing required payment parameters' },
        { status: 400 }
      );
    }

    // Verify signature
    const text = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(text.toString())
      .digest('hex');

    const isSignatureValid = expectedSignature === razorpay_signature;

    if (!isSignatureValid) {
      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    // Payment verified successfully - now create order in Shopify
    if (!cartId || !email || !shippingAddress) {
      return NextResponse.json(
        { error: 'Missing required order information (cartId, email, shippingAddress)' },
        { status: 400 }
      );
    }

    // Get cart data
    const cart = await getCart(cartId);
    if (!cart || !cart.lines || !cart.lines.edges.length) {
      return NextResponse.json({ error: 'Cart is empty or not found' }, { status: 400 });
    }

    // Create order in Shopify
    const order = await createOrderFromCart({
      cart,
      email,
      shippingAddress,
      billingAddress,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });

    return NextResponse.json({
      success: true,
      message: 'Payment verified and order created successfully',
      payment: {
        order_id: razorpay_order_id,
        payment_id: razorpay_payment_id,
        signature: razorpay_signature,
      },
      order
    });
  } catch (error) {
    console.error('Error verifying payment and creating order:', error);
    return NextResponse.json(
      { error: 'Payment verification or order creation failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
