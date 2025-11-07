import { shopifyFetch } from './client';
import {
  CREATE_CHECKOUT_MUTATION,
  UPDATE_CHECKOUT_MUTATION,
  CHECKOUT_SHIPPING_ADDRESS_UPDATE_MUTATION,
  CHECKOUT_SHIPPING_LINE_UPDATE_MUTATION,
  CHECKOUT_DISCOUNT_CODE_APPLY_MUTATION,
  CHECKOUT_DISCOUNT_CODE_REMOVE_MUTATION,
  GET_CHECKOUT_QUERY
} from './queries';
import { 
  ShopifyCheckout, 
  CheckoutCreateInput, 
  CheckoutLineItemUpdateInput, 
  AddressInput 
} from '@/types/shopify';

export async function createCheckout(input: CheckoutCreateInput): Promise<ShopifyCheckout> {
  const result = await shopifyFetch<{
    checkoutCreate: {
      checkout: ShopifyCheckout;
      checkoutUserErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: CREATE_CHECKOUT_MUTATION,
    variables: { input },
    cache: 'no-store',
  });

  if (result.data.checkoutCreate.checkoutUserErrors.length > 0) {
    throw new Error(result.data.checkoutCreate.checkoutUserErrors[0].message);
  }

  return result.data.checkoutCreate.checkout;
}

export async function updateCheckout(
  checkoutId: string, 
  lineItems: CheckoutLineItemUpdateInput[]
): Promise<ShopifyCheckout> {
  const result = await shopifyFetch<{
    checkoutLineItemsUpdate: {
      checkout: ShopifyCheckout;
      userErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: UPDATE_CHECKOUT_MUTATION,
    variables: { checkoutId, lineItems },
    cache: 'no-store',
  });

  if (result.data.checkoutLineItemsUpdate.userErrors.length > 0) {
    throw new Error(result.data.checkoutLineItemsUpdate.userErrors[0].message);
  }

  return result.data.checkoutLineItemsUpdate.checkout;
}

export async function updateCheckoutShippingAddress(
  checkoutId: string, 
  shippingAddress: AddressInput
): Promise<ShopifyCheckout> {
  const result = await shopifyFetch<{
    checkoutShippingAddressUpdate: {
      checkout: ShopifyCheckout;
      checkoutUserErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: CHECKOUT_SHIPPING_ADDRESS_UPDATE_MUTATION,
    variables: { checkoutId, shippingAddress },
    cache: 'no-store',
  });

  if (result.data.checkoutShippingAddressUpdate.checkoutUserErrors.length > 0) {
    throw new Error(result.data.checkoutShippingAddressUpdate.checkoutUserErrors[0].message);
  }

  return result.data.checkoutShippingAddressUpdate.checkout;
}

export async function updateCheckoutShippingLine(
  checkoutId: string, 
  shippingRateHandle: string
): Promise<ShopifyCheckout> {
  const result = await shopifyFetch<{
    checkoutShippingLineUpdate: {
      checkout: ShopifyCheckout;
      checkoutUserErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: CHECKOUT_SHIPPING_LINE_UPDATE_MUTATION,
    variables: { checkoutId, shippingRateHandle },
    cache: 'no-store',
  });

  if (result.data.checkoutShippingLineUpdate.checkoutUserErrors.length > 0) {
    throw new Error(result.data.checkoutShippingLineUpdate.checkoutUserErrors[0].message);
  }

  return result.data.checkoutShippingLineUpdate.checkout;
}

export async function applyCheckoutDiscountCode(
  checkoutId: string, 
  discountCode: string
): Promise<ShopifyCheckout> {
  const result = await shopifyFetch<{
    checkoutDiscountCodeApply: {
      checkout: ShopifyCheckout;
      checkoutUserErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: CHECKOUT_DISCOUNT_CODE_APPLY_MUTATION,
    variables: { checkoutId, discountCode },
    cache: 'no-store',
  });

  if (result.data.checkoutDiscountCodeApply.checkoutUserErrors.length > 0) {
    throw new Error(result.data.checkoutDiscountCodeApply.checkoutUserErrors[0].message);
  }

  return result.data.checkoutDiscountCodeApply.checkout;
}

export async function removeCheckoutDiscountCode(checkoutId: string): Promise<ShopifyCheckout> {
  const result = await shopifyFetch<{
    checkoutDiscountCodeRemove: {
      checkout: ShopifyCheckout;
      checkoutUserErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: CHECKOUT_DISCOUNT_CODE_REMOVE_MUTATION,
    variables: { checkoutId },
    cache: 'no-store',
  });

  if (result.data.checkoutDiscountCodeRemove.checkoutUserErrors.length > 0) {
    throw new Error(result.data.checkoutDiscountCodeRemove.checkoutUserErrors[0].message);
  }

  return result.data.checkoutDiscountCodeRemove.checkout;
}

export async function getCheckout(checkoutId: string): Promise<ShopifyCheckout> {
  const result = await shopifyFetch<{
    node: ShopifyCheckout;
  }>({
    query: GET_CHECKOUT_QUERY,
    variables: { id: checkoutId },
    cache: 'no-store',
  });

  if (!result.data.node) {
    throw new Error('Checkout not found');
  }

  return result.data.node;
}
