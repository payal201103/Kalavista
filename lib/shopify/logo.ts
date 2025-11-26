// lib/shopify/logo.ts
import { shopifyFetch } from "./client";
import { GET_LOGO_QUERY } from "./queries";

export async function getLogo(first = 1) {
    const res: any = await shopifyFetch({
      query: GET_LOGO_QUERY,
      variables: { first },
    });
  
    const metaobjects = res?.data?.metaobjects?.edges ?? [];
  
    return metaobjects.map((edge: any) => {
      const obj: any = {
        id: edge.node.id,
        handle: edge.node.handle,
      };
  
      edge.node.fields.forEach((field: any) => {
        obj[field.key] = field.reference?.image || field.value;
      });
  
      return obj;
    });
  }
  
