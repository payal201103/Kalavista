import { shopifyFetch } from "./client";
import { GET_VIDEO_QUERY } from "./queries";

export async function getVideos(first = 10) {
    const res: any = await shopifyFetch({
      query: GET_VIDEO_QUERY,
      variables: { first },
    });
  
    const metaobjects = res?.data?.metaobjects?.edges || [];
  
    return metaobjects.map((edge: any) => {
      const fields = edge.node.fields;
      const videoField = fields.find((f: any) => f.key === "video");
  
      return {
        id: edge.node.id,
        handle: edge.node.handle,
        video: videoField?.reference?.sources?.[0] || null,
      };
    });
  }
  
