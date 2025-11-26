import { shopifyFetch } from "./client";
import { GET_POP_CARD_QUERY } from "./queries";

export async function getPopCards(first = 10) {
  const res = await shopifyFetch({
    query: GET_POP_CARD_QUERY,
    variables: { first },
  });

  console.log("Raw PopCard Response:", JSON.stringify(res, null, 2));

  const metaobjects = (res as any)?.data?.metaobjects?.edges || [];

  return metaobjects.map((edge: any) => {
    const fields = edge.node.fields;

    const imageField = fields.find((f: any) => f.key === "image");

    const image = imageField?.reference?.image
      ? {
          url: imageField.reference.image.url,
          altText: imageField.reference.image.altText || "",
        }
      : null;

    return {
      id: edge.node.id,
      handle: edge.node.handle,
      image,
    };
  });
}
