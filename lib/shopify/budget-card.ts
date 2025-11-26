import { shopifyFetch } from "./client";
import { GET_BUDGET_CARD_QUERY } from "./queries";

export async function getBudgetCards(first = 10) {
  const res = await shopifyFetch({
    query: GET_BUDGET_CARD_QUERY,
    variables: { first },
  });

  const metaobjects = (res as any)?.data?.metaobjects?.edges || [];

  return metaobjects.map((edge: any) => {
    const fields = edge.node.fields;

    const imageField = fields.find((f: any) => f.key === "image");
    const titleField = fields.find((f: any) => f.key === "title");
    const priceField = fields.find((f: any) => f.key === "price");

    return {
      id: edge.node.id,
      handle: edge.node.handle,
      image: imageField?.reference?.image || null,
      title: titleField?.value || "",
      price: priceField?.value || "",
    };
  });
}
