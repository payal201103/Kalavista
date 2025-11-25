import { getBanners } from "@/lib/shopify/banner";
import BannerImageClient from "./BannerClient";

export default async function BannerImageServer() {
  const banners = await getBanners(1);
  return <BannerImageClient banners={banners} />;
}
