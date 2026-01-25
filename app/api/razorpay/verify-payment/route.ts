import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getCart } from '@/lib/shopify/cart';
import { createOrderFromCart } from '@/lib/shopify/orders';

const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

export async function POST(request: NextRequest) {
  try {
    if (!RAZORPAY_KEY_SECRET) {
      console.error('[Razorpay] Secret not configured');
      return NextResponse.json(
        { error: 'Razorpay secret not configured' },
        { status: 500 }
      );
    }

    const body = await request.json();
    console.log('[Razorpay] Incoming verify-payment body:', JSON.stringify(body, null, 2));
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      cartId,
      cart_id,
      email,
      shippingAddress,
      shipping_address,
      billingAddress,
      billing_address,
    } = body;

    // Accept both camelCase and snake_case for compatibility
    const cartIdFinal = cartId || cart_id;
    const shippingAddressFinal = shippingAddress || shipping_address;
    const billingAddressFinal = billingAddress || billing_address;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      console.error('[Razorpay] Missing required payment parameters', { razorpay_order_id, razorpay_payment_id, razorpay_signature });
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
    console.log('[Razorpay] Signature verification:', {
      text,
      expectedSignature,
      providedSignature: razorpay_signature,
      isSignatureValid
    });

    if (!isSignatureValid) {
      console.error('[Razorpay] Invalid payment signature', { expectedSignature, providedSignature: razorpay_signature });
      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    // Payment verified successfully - now create order in Shopify
    if (!cartIdFinal || !email || !shippingAddressFinal) {
      console.error('[Razorpay] Missing required order information', { cartIdFinal, email, shippingAddressFinal });
      return NextResponse.json(
        { error: 'Missing required order information (cartId, email, shippingAddress)' },
        { status: 400 }
      );
    }

    // Get cart data
    console.log('[Razorpay] Fetching cart:', cartIdFinal);
    const cart = await getCart(cartIdFinal);
    if (!cart || !cart.lines || !cart.lines.edges.length) {
      console.error('[Razorpay] Cart is empty or not found', { cart });
      return NextResponse.json({ error: 'Cart is empty or not found' }, { status: 400 });
    }

    // Create order in Shopify
    console.log('[Razorpay] Creating Shopify order with:', {
      cartId: cartIdFinal,
      email,
      shippingAddress: shippingAddressFinal,
      billingAddress: billingAddressFinal,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });
    const order = await createOrderFromCart({
      cart,
      email,
      shippingAddress: shippingAddressFinal,
      billingAddress: billingAddressFinal,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });

    console.log('[Razorpay] Order created successfully:', order);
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
    console.error('[Razorpay] Error verifying payment and creating order:', error);
    return NextResponse.json(
      { error: 'Payment verification or order creation failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
