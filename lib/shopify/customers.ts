import { shopifyFetch } from './client';
import {
  CUSTOMER_QUERY,
  CREATE_CUSTOMER_MUTATION,
  CREATE_CUSTOMER_ACCESS_TOKEN_MUTATION,
  DELETE_CUSTOMER_ACCESS_TOKEN_MUTATION,
  CUSTOMER_RECOVER_MUTATION,
  CUSTOMER_UPDATE_MUTATION,
  CUSTOMER_ADDRESS_CREATE_MUTATION,
  CUSTOMER_ADDRESS_UPDATE_MUTATION,
  CUSTOMER_DEFAULT_ADDRESS_UPDATE_MUTATION,
} from './queries';
import { ShopifyCustomer, CustomerUpdateInput, AddressInput } from '@/types/shopify';

export async function createCustomer({
  email,
  password,
  firstName,
  lastName,
}: {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}) {
  const result = await shopifyFetch<{
    customerCreate: {
      customer: ShopifyCustomer;
      customerUserErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: CREATE_CUSTOMER_MUTATION,
    variables: {
      input: {
        email,
        password,
        firstName,
        lastName,
      },
    },
    cache: 'no-store',
  });

  if (result.data.customerCreate.customerUserErrors.length > 0) {
    throw new Error(result.data.customerCreate.customerUserErrors[0].message);
  }

  return result.data.customerCreate.customer;
}

export async function createCustomerAccessToken({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  const result = await shopifyFetch<{
    customerAccessTokenCreate: {
      customerAccessToken: {
        accessToken: string;
        expiresAt: string;
      };
      customerUserErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: CREATE_CUSTOMER_ACCESS_TOKEN_MUTATION,
    variables: {
      input: {
        email,
        password,
      },
    },
    cache: 'no-store',
  });

  if (result.data.customerAccessTokenCreate.customerUserErrors.length > 0) {
    throw new Error(result.data.customerAccessTokenCreate.customerUserErrors[0].message);
  }

  return result.data.customerAccessTokenCreate.customerAccessToken;
}

export async function getCustomer(customerAccessToken: string) {
  const result = await shopifyFetch<{ customer: ShopifyCustomer }>({
    query: CUSTOMER_QUERY,
    variables: { customerAccessToken },
    cache: 'no-store',
  });

  return result.data.customer;
}

export async function updateCustomer(
  customerAccessToken: string,
  input: CustomerUpdateInput
) {
  const result = await shopifyFetch<{
    customerUpdate: {
      customer: ShopifyCustomer;
      customerUserErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: CUSTOMER_UPDATE_MUTATION,
    variables: {
      customerAccessToken,
      customer: input,
    },
    cache: 'no-store',
  });

  if (result.data.customerUpdate.customerUserErrors.length > 0) {
    throw new Error(result.data.customerUpdate.customerUserErrors[0].message);
  }

  return result.data.customerUpdate.customer;
}

export async function createCustomerAddress(
  customerAccessToken: string,
  address: AddressInput
) {
  const result = await shopifyFetch<{
    customerAddressCreate: {
      customerAddress: any;
      customerUserErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: CUSTOMER_ADDRESS_CREATE_MUTATION,
    variables: {
      customerAccessToken,
      address,
    },
    cache: 'no-store',
  });

  if (result.data.customerAddressCreate.customerUserErrors.length > 0) {
    throw new Error(result.data.customerAddressCreate.customerUserErrors[0].message);
  }

  return result.data.customerAddressCreate.customerAddress;
}

export async function updateCustomerAddress(
  customerAccessToken: string,
  addressId: string,
  address: AddressInput
) {
  const result = await shopifyFetch<{
    customerAddressUpdate: {
      customerAddress: any;
      customerUserErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: CUSTOMER_ADDRESS_UPDATE_MUTATION,
    variables: {
      customerAccessToken,
      id: addressId,
      address,
    },
    cache: 'no-store',
  });

  if (result.data.customerAddressUpdate.customerUserErrors.length > 0) {
    throw new Error(result.data.customerAddressUpdate.customerUserErrors[0].message);
  }

  return result.data.customerAddressUpdate.customerAddress;
}

export async function updateCustomerDefaultAddress(
  customerAccessToken: string,
  addressId: string
) {
  const result = await shopifyFetch<{
    customerDefaultAddressUpdate: {
      customer: ShopifyCustomer;
      customerUserErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: CUSTOMER_DEFAULT_ADDRESS_UPDATE_MUTATION,
    variables: {
      customerAccessToken,
      addressId,
    },
    cache: 'no-store',
  });

  if (result.data.customerDefaultAddressUpdate.customerUserErrors.length > 0) {
    throw new Error(result.data.customerDefaultAddressUpdate.customerUserErrors[0].message);
  }

  return result.data.customerDefaultAddressUpdate.customer;
}

export async function deleteCustomerAccessToken(customerAccessToken: string) {
  const result = await shopifyFetch<{
    customerAccessTokenDelete: {
      deletedAccessToken: string;
      deletedCustomerAccessTokenId: string;
      userErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: DELETE_CUSTOMER_ACCESS_TOKEN_MUTATION,
    variables: { customerAccessToken },
    cache: 'no-store',
  });

  if (result.data.customerAccessTokenDelete.userErrors.length > 0) {
    throw new Error(result.data.customerAccessTokenDelete.userErrors[0].message);
  }

  return result.data.customerAccessTokenDelete.deletedAccessToken;
}

export async function recoverCustomerPassword(email: string) {
  const result = await shopifyFetch<{
    customerRecover: {
      customerUserErrors: Array<{ field: string[]; message: string }>;
    };
  }>({
    query: CUSTOMER_RECOVER_MUTATION,
    variables: { email },
    cache: 'no-store',
  });

  if (result.data.customerRecover.customerUserErrors.length > 0) {
    throw new Error(result.data.customerRecover.customerUserErrors[0].message);
  }

  return true;
}

// Customer session management
export class CustomerManager {
  private static instance: CustomerManager;
  private accessToken: string | null = null;
  private customer: ShopifyCustomer | null = null;

  private constructor() {
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem('shopify-customer-token');
    }
  }

  static getInstance(): CustomerManager {
    if (!CustomerManager.instance) {
      CustomerManager.instance = new CustomerManager();
    }
    return CustomerManager.instance;
  }

  async signIn(email: string, password: string): Promise<ShopifyCustomer> {
    const tokenData = await createCustomerAccessToken({ email, password });
    this.accessToken = tokenData.accessToken;
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('shopify-customer-token', tokenData.accessToken);
    }

    this.customer = await getCustomer(tokenData.accessToken);
    return this.customer;
  }

  async signUp({
    email,
    password,
    firstName,
    lastName,
  }: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }): Promise<ShopifyCustomer> {
    const customer = await createCustomer({ email, password, firstName, lastName });
    
    // Automatically sign in after registration
    return this.signIn(email, password);
  }

  async signOut(): Promise<void> {
    if (this.accessToken) {
      try {
        await deleteCustomerAccessToken(this.accessToken);
      } catch (error) {
        console.error('Error deleting access token:', error);
      }
    }

    this.accessToken = null;
    this.customer = null;

    if (typeof window !== 'undefined') {
      localStorage.removeItem('shopify-customer-token');
    }
  }

  async getCurrentCustomer(): Promise<ShopifyCustomer | null> {
    if (!this.accessToken) return null;

    if (this.customer) return this.customer;

    try {
      this.customer = await getCustomer(this.accessToken);
      return this.customer;
    } catch (error) {
      // Token might be expired, clear it
      this.signOut();
      return null;
    }
  }

  async updateCustomer(input: CustomerUpdateInput): Promise<ShopifyCustomer> {
    if (!this.accessToken) {
      throw new Error('Not authenticated');
    }

    this.customer = await updateCustomer(this.accessToken, input);
    return this.customer;
  }

  async createAddress(address: AddressInput): Promise<any> {
    if (!this.accessToken) {
      throw new Error('Not authenticated');
    }

    const newAddress = await createCustomerAddress(this.accessToken, address);
    
    // Set as default address if it's the first one
    if (newAddress?.id) {
      await updateCustomerDefaultAddress(this.accessToken, newAddress.id);
    }

    // Refresh customer data
    this.customer = await getCustomer(this.accessToken);
    
    return newAddress;
  }

  async updateAddress(addressId: string, address: AddressInput): Promise<any> {
    if (!this.accessToken) {
      throw new Error('Not authenticated');
    }

    const updatedAddress = await updateCustomerAddress(this.accessToken, addressId, address);
    
    // Refresh customer data
    this.customer = await getCustomer(this.accessToken);
    
    return updatedAddress;
  }

  async setDefaultAddress(addressId: string): Promise<ShopifyCustomer> {
    if (!this.accessToken) {
      throw new Error('Not authenticated');
    }

    this.customer = await updateCustomerDefaultAddress(this.accessToken, addressId);
    return this.customer;
  }

  isSignedIn(): boolean {
    return !!this.accessToken;
  }

  async resetPassword(email: string): Promise<void> {
    await recoverCustomerPassword(email);
  }
}