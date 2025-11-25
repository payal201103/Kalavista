import { shopifyFetch } from "./client";
import { GET_BANNER_QUERY } from "./queries";

export interface Banner {
  id: string;
  handle: string;
  title?: string;
  description?: string;
  image?: {
    url: string;
    altText?: string;
    width?: number;
    height?: number;
  };
}

export async function getBanner(): Promise<Banner | null> {
  try {
    const res = await shopifyFetch<{
      data?: {
        metaobjects?: {
          edges?: Array<{
            node: {
              id: string;
              handle: string;
              fields: Array<{
                key: string;
                value: string;
                reference?: {
                  image?: {
                    url: string;
                    altText?: string;
                    width?: number;
                    height?: number;
                  };
                };
              }>;
            };
          }>;
        };
      };
    }>({
      query: GET_BANNER_QUERY,
      variables: { first: 1 },
      cache: 'force-cache',
      tags: ['banners'],
      revalidate: 3600,
    });

    const edges = res?.data?.metaobjects?.edges;
    if (!edges || edges.length === 0) {
      return null;
    }

    const node = edges[0].node;
    const fields = node.fields.reduce((acc: any, field: any) => {
      if (field.key === "image" && field.reference?.image) {
        acc.image = field.reference.image;
      } else {
        acc[field.key] = field.value;
      }
      return acc;
    }, {});

    return {
      id: node.id,
      handle: node.handle,
      ...fields,
    };
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error fetching banner:', error);
    }
    return null;
  }
}

