// banner.ts
import { shopifyFetch } from "./client";
import { GET_BANNER_QUERY } from "./queries";

export async function getBanners(first = 10) {
  const res = await shopifyFetch({
    query: GET_BANNER_QUERY,
    variables: { first },
  });

  const metaobjects = res?.data?.metaobjects?.edges || [];

  const items = metaobjects.map((edge: any) => {
    const fields = edge.node.fields.reduce((acc: any, field: any) => {
      if (field.key === "image" && field.reference?.image) {
        acc.image = field.reference.image;
      } else {
        acc[field.key] = field.value;
      }
      return acc;
    }, {})

    return {
      id: edge.node.id,
      handle: edge.node.handle,
      ...fields
    };
  });

  return items;
}
