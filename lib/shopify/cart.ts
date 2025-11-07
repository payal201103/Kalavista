import { shopifyFetch } from './client';
import {
  GET_CART_QUERY,
  CREATE_CART_MUTATION,
  ADD_TO_CART_MUTATION,
  UPDATE_CART_MUTATION,
  REMOVE_FROM_CART_MUTATION,
} from './queries';
import { ShopifyCart, CartInput, CartLineInput } from '@/types/shopify';

export async function createCart(lines: CartLineInput[] = []) {
  const result = await shopifyFetch<{
    cartCreate: {
      cart: ShopifyCart;
      userErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: CREATE_CART_MUTATION,
    variables: {
      cartInput: { lines },
    },
    cache: 'no-store',
  });

  if (result.data.cartCreate.userErrors.length > 0) {
    throw new Error(result.data.cartCreate.userErrors[0].message);
  }

  return result.data.cartCreate.cart;
}

export async function getCart(cartId: string) {
  const result = await shopifyFetch<{ cart: ShopifyCart }>({
    query: GET_CART_QUERY,
    variables: { cartId },
    cache: 'no-store',
    tags: [`cart-${cartId}`],
  });

  return result.data.cart;
}

export async function addToCart(cartId: string, lines: CartLineInput[]) {
  const result = await shopifyFetch<{
    cartLinesAdd: {
      cart: ShopifyCart;
      userErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: ADD_TO_CART_MUTATION,
    variables: {
      cartId,
      lines,
    },
    cache: 'no-store',
  });

  // Check if the cart was successfully created/updated despite user errors
  if (result.data.cartLinesAdd.cart) {
    return result.data.cartLinesAdd.cart;
  }

  // Only throw error if there are user errors AND no cart was returned
  if (result.data.cartLinesAdd.userErrors.length > 0) {
    throw new Error(result.data.cartLinesAdd.userErrors[0].message);
  }

  return result.data.cartLinesAdd.cart;
}

export async function updateCart(
  cartId: string,
  lines: Array<{ id: string; quantity: number }>
) {
  const result = await shopifyFetch<{
    cartLinesUpdate: {
      cart: ShopifyCart;
      userErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: UPDATE_CART_MUTATION,
    variables: {
      cartId,
      lines,
    },
    cache: 'no-store',
  });

  if (result.data.cartLinesUpdate.userErrors.length > 0) {
    throw new Error(result.data.cartLinesUpdate.userErrors[0].message);
  }

  return result.data.cartLinesUpdate.cart;
}

export async function removeFromCart(cartId: string, lineIds: string[]) {
  const result = await shopifyFetch<{
    cartLinesRemove: {
      cart: ShopifyCart;
      userErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: REMOVE_FROM_CART_MUTATION,
    variables: {
      cartId,
      lineIds,
    },
    cache: 'no-store',
  });

  if (result.data.cartLinesRemove.userErrors.length > 0) {
    throw new Error(result.data.cartLinesRemove.userErrors[0].message);
  }

  return result.data.cartLinesRemove.cart;
}

// Helper functions
export function getCartItemCount(cart: ShopifyCart | null): number {
  if (!cart) return 0;
  return cart.lines.edges.reduce((total, { node }) => total + node.quantity, 0);
}

export function getCartSubtotal(cart: ShopifyCart | null): number {
  if (!cart) return 0;
  return parseFloat(cart.estimatedCost.subtotalAmount.amount);
}

export function getCartTotal(cart: ShopifyCart | null): number {
  if (!cart) return 0;
  return parseFloat(cart.estimatedCost.totalAmount.amount);
}

// Client-side cart management
export class CartManager {
  private static instance: CartManager;
  private cartId: string | null = null;

  private constructor() {
    if (typeof window !== 'undefined') {
      this.cartId = localStorage.getItem('shopify-cart-id');
    }
  }

  static getInstance(): CartManager {
    if (!CartManager.instance) {
      CartManager.instance = new CartManager();
    }
    return CartManager.instance;
  }

  async getOrCreateCart(): Promise<string> {
    if (this.cartId) {
      try {
        const existingCart = await getCart(this.cartId);
        if (existingCart) {
          return this.cartId;
        } else {
          // Cart is null, clear the stored ID
          this.cartId = null;
          if (typeof window !== 'undefined') {
            localStorage.removeItem('shopify-cart-id');
          }
        }
      } catch (error) {
        // Cart doesn't exist or there's an error, create a new one
        console.log('Cart not found or error occurred, creating new cart:', error);
        this.cartId = null;
        if (typeof window !== 'undefined') {
          localStorage.removeItem('shopify-cart-id');
        }
      }
    }

    const cart = await createCart();
    this.cartId = cart.id;
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('shopify-cart-id', cart.id);
    }

    return cart.id;
  }

  async addItem(merchandiseId: string, quantity: number = 1): Promise<ShopifyCart> {
    try {
      const cartId = await this.getOrCreateCart();
      const updatedCart = await addToCart(cartId, [{ merchandiseId, quantity }]);
      
      // Update stored cart ID if it changed
      if (updatedCart.id !== this.cartId) {
        this.cartId = updatedCart.id;
        if (typeof window !== 'undefined') {
          localStorage.setItem('shopify-cart-id', updatedCart.id);
        }
      }
      
      return updatedCart;
    } catch (error) {
      // If cart doesn't exist, clear it and try again with a new cart
      console.log('Cart error, creating new cart and retrying:', error);
      this.cartId = null;
      if (typeof window !== 'undefined') {
        localStorage.removeItem('shopify-cart-id');
      }
      
      const newCartId = await this.getOrCreateCart();
      const updatedCart = await addToCart(newCartId, [{ merchandiseId, quantity }]);
      
      // Update stored cart ID
      this.cartId = updatedCart.id;
      if (typeof window !== 'undefined') {
        localStorage.setItem('shopify-cart-id', updatedCart.id);
      }
      
      return updatedCart;
    }
  }

  async updateItem(lineId: string, quantity: number): Promise<ShopifyCart> {
    if (!this.cartId) throw new Error('No cart found');
    return updateCart(this.cartId, [{ id: lineId, quantity }]);
  }

  async removeItem(lineId: string): Promise<ShopifyCart> {
    if (!this.cartId) throw new Error('No cart found');
    return removeFromCart(this.cartId, [lineId]);
  }

  async getCurrentCart(): Promise<ShopifyCart | null> {
    if (!this.cartId) return null;
    try {
      return await getCart(this.cartId);
    } catch (error) {
      return null;
    }
  }

  async getCart(cartId: string): Promise<ShopifyCart | null> {
    try {
      return await getCart(cartId);
    } catch (error) {
      return null;
    }
  }

  async clearCart(): Promise<void> {
    this.cartId = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('shopify-cart-id');
    }
  }
}