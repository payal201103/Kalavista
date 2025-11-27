import { getModels } from "@/lib/shopify/model";

export default async function ModelSection() {
  const models = await getModels(5);
  const model = models[0];

  return (
    <div>
      <img
        src={model.image.url}
        alt={model.image.altText || "Model"}
        width={model.image.width}
        height={model.image.height}
      />
    </div>
  );
}
