// hero.ts
import { shopifyFetch } from "./client";
import { GET_HERO_SECTIONS_QUERY } from "./queries";

export async function getHeroSections(first = 10) {
    const res: any = await shopifyFetch({
        query: GET_HERO_SECTIONS_QUERY,
        variables: { first },
    });

    const metaobjects = res?.data?.metaobjects?.edges || [];

    const items = metaobjects.map((edge: any) => {
        const fields = edge?.node?.fields || [];

        const heroData: any = {};

        fields.forEach((field: any) => {
            if (field?.reference?.image?.url) {
                heroData[field.key] = field.reference.image.url;
            }
            else if (field?.value) {
                heroData[field.key] = field.value;
            }
        });

        return {
            id: edge?.node?.id,
            handle: edge?.node?.handle,
            ...heroData,
        };
    });

    return items;
}
