import { shopifyFetch } from "./client";
import { GET_COMMUNITY_QUERY } from "./queries";

export async function getCommunityImages(first = 10) {

    const res = await shopifyFetch({
        query: GET_COMMUNITY_QUERY,
        variables: { first },
    });

    const metaobjects = (res?.data as { metaobjects?: { edges: any[] } })?.metaobjects?.edges || [];

    return metaobjects.map((edge: any, index: number) => {
        const fields = edge.node.fields;

        const imageField = fields.find((f: any) => f.key === "image");

        const imageData = imageField?.reference?.image
            ? {
                url: imageField.reference.image.url,
                alt: imageField.reference.image.altText,
            }
            : null;

        const finalObject = {
            id: edge.node.id,
            handle: edge.node.handle,
            image: imageData,
        };


        return finalObject;
    });
}
