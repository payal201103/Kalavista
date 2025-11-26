// lib/shopify/logo.ts
import { shopifyFetch } from "./client";
import { GET_LOGO_QUERY } from "./queries";

export async function getLogo(first = 1) {
  const res = await shopifyFetch({
    query: GET_LOGO_QUERY,
    variables: { first },
  });

  const metaobjects = res?.data?.metaobjects?.edges || [];

  const items = metaobjects.map((edge: any) => {
    const obj: any = { id: edge.node.id, handle: edge.node.handle };

    edge.node.fields.forEach((field: any) => {
      if (field.reference?.image) {
        obj[field.key] = field.reference.image; 
      } else {
        obj[field.key] = field.value;
      }
    });

    return obj;
  });

  return items;
}
