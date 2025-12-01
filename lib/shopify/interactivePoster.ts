import { shopifyFetch } from "./client";
import { GET_INTERACTIVE_POSTER_QUERY, GET_POSTER_HOTSPOTS_QUERY } from "./queries";

export interface InteractivePoster {
  id: string;
  handle: string;
  posterImage?: {
    url: string;
    altText?: string;
    width?: number;
    height?: number;
  };
  title?: string;
  description?: string;
}

export interface PosterHotspot {
  id: string;
  handle: string;
  posterId?: string;
  product?: {
    id: string;
    title: string;
    handle: string;
    image?: {
      url: string;
      altText?: string;
      width?: number;
      height?: number;
    };
    price?: {
      amount: string;
      currencyCode: string;
    };
    compareAtPrice?: {
      amount: string;
      currencyCode: string;
    };
    availableForSale?: boolean;
    quantityAvailable?: number;
  };
  positionTop?: number;
  positionLeft?: number;
  tooltipText?: string;
}

export async function getInteractivePoster(first = 1): Promise<InteractivePoster[]> {
  const res = await shopifyFetch<{
    data?: {
      metaobjects?: {
        edges?: Array<{
          node: {
            id: string;
            handle: string;
            fields: Array<{
              key: string;
              value?: string;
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
    query: GET_INTERACTIVE_POSTER_QUERY,
    variables: { first },
    cache: 'force-cache',
    tags: ['interactive-poster'],
    revalidate: 3600,
  });

  const metaobjects = (res?.data as any)?.metaobjects?.edges || [];

  return metaobjects.map((edge: any) => {
    const fields = edge.node.fields.reduce((acc: any, field: any) => {
      if (field.key === "poster_image" && field.reference?.image) {
        acc.posterImage = field.reference.image;
      } else if (field.value) {
        acc[field.key] = field.value;
      }
      return acc;
    }, {});

    return {
      id: edge.node.id,
      handle: edge.node.handle,
      ...fields,
    };
  });
}

export async function getPosterHotspots(first = 50): Promise<PosterHotspot[]> {
  const res = await shopifyFetch<{
    data?: {
      metaobjects?: {
        edges?: Array<{
          node: {
            id: string;
            handle: string;
            fields: Array<{
              key: string;
              value?: string;
              reference?: {
                image?: {
                  url: string;
                  altText?: string;
                  width?: number;
                  height?: number;
                };
                id?: string;
                title?: string;
                handle?: string;
                images?: {
                  edges?: Array<{
                    node: {
                      id: string;
                      url: string;
                      altText?: string;
                      width?: number;
                      height?: number;
                    };
                  }>;
                };
                priceRange?: {
                  minVariantPrice?: {
                    amount: string;
                    currencyCode: string;
                  };
                };
                compareAtPriceRange?: {
                  minVariantPrice?: {
                    amount: string;
                    currencyCode: string;
                  };
                };
                variants?: {
                  edges?: Array<{
                    node: {
                      id: string;
                      availableForSale?: boolean;
                      quantityAvailable?: number;
                    };
                  }>;
                };
              };
            }>;
          };
        }>;
      };
    };
  }>({
    query: GET_POSTER_HOTSPOTS_QUERY,
    variables: { first },
    cache: 'force-cache',
    tags: ['poster-hotspots'],
    revalidate: 3600,
  });

  const metaobjects = (res?.data as any)?.metaobjects?.edges || [];

  return metaobjects.map((edge: any) => {
    const fields: any = {};
    let product: any = null;
    let posterId: string | undefined;

    edge.node.fields.forEach((field: any) => {
      if (field.key === "product" && field.reference) {
        // Product reference
        const ref = field.reference;
        const firstImage = ref.images?.edges?.[0]?.node;
        const firstVariant = ref.variants?.edges?.[0]?.node;

        product = {
          id: ref.id || '',
          title: ref.title || '',
          handle: ref.handle || '',
          image: firstImage ? {
            url: firstImage.url,
            altText: firstImage.altText,
            width: firstImage.width,
            height: firstImage.height,
          } : undefined,
          price: ref.priceRange?.minVariantPrice ? {
            amount: ref.priceRange.minVariantPrice.amount,
            currencyCode: ref.priceRange.minVariantPrice.currencyCode,
          } : undefined,
          compareAtPrice: ref.compareAtPriceRange?.minVariantPrice ? {
            amount: ref.compareAtPriceRange.minVariantPrice.amount,
            currencyCode: ref.compareAtPriceRange.minVariantPrice.currencyCode,
          } : undefined,
          availableForSale: firstVariant?.availableForSale,
          quantityAvailable: firstVariant?.quantityAvailable,
        };
      } else if (field.key === "poster" && field.reference?.id) {
        // Poster reference
        posterId = field.reference.id;
      } else if (field.value) {
        // Regular field (position_top, position_left, tooltip_text)
        if (field.key === "position_top" || field.key === "position_left") {
          fields[field.key] = parseFloat(field.value);
        } else {
          fields[field.key] = field.value;
        }
      }
    });

    return {
      id: edge.node.id,
      handle: edge.node.handle,
      posterId,
      product: product || undefined,
      positionTop: fields.position_top,
      positionLeft: fields.position_left,
      tooltipText: fields.tooltip_text,
    };
  });
}

