// lib/shopify/colorKit.ts

import { shopifyFetch } from "./client";
import { GET_COLORKIT_POP_QUERY } from "./queries";

interface MetaobjectEdge {
    node: {
        id: string;
        handle: string;
        fields: Array<{
            key: string;
            value?: string;
            reference?: {
                image?: {
                    url?: string;
                    altText?: string;
                };
            };
        }>;
    };
}

interface ShopifyResponse {
    data: {
        metaobjects: {
            edges: MetaobjectEdge[];
        };
    };
}

export async function getColorKitPop(first = 10) {
    const res = await shopifyFetch({
        query: GET_COLORKIT_POP_QUERY,
        variables: { first },
    }) as ShopifyResponse;

    const metaobjects = res?.data?.metaobjects?.edges || [];

    return metaobjects.map((edge: any) => {
        const fields = edge.node.fields;

        const imageField = fields.find((f: any) => f.key === "image");
        const titleField = fields.find((f: any) => f.key === "title");

        return {
            id: edge.node.id,
            handle: edge.node.handle,
            title: titleField?.value || "",
            image: imageField?.reference?.image?.url || "",
            alt: imageField?.reference?.image?.altText || "",
        };
    });
}
