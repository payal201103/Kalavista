import { shopifyFetch } from "./client";
import { GET_MODEL_QUERY } from "./queries";

interface ShopifyMetaobjectResponse {
    data?: {
        metaobjects?: {
            edges: any[];
        };
    };
}

export async function getModels(first = 10) {
    const res: ShopifyMetaobjectResponse = await shopifyFetch({
        query: GET_MODEL_QUERY,
        variables: { first },
    });

    const metaobjects = res?.data?.metaobjects?.edges || [];

    return metaobjects.map((edge: any) => {
        const fields = edge.node.fields.reduce((acc: any, field: any) => {
            acc[field.key] = field.reference
                ? field.reference.image
                : field.value;
            return acc;
        }, {});

        return {
            id: edge.node.id,
            handle: edge.node.handle,
            ...fields,
        };
    });
}

