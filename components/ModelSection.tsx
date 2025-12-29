import { getModels } from "@/lib/shopify/model";

export default async function ModelSection() {
  try {
    const models = await getModels(5);
    const model = models[0];

    if (!model || !model.image) {
      return null;
    }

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
  } catch (error) {
    console.error("Error loading model section:", error);
    return null;
  }
}
