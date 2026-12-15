import type { DbProduct, DbProductVariant, Product } from "./types";

export function mapDbProduct(
  product: DbProduct,
  variants: DbProductVariant[] = []
): Product {
  return {
    id: Number(product.product_id),
    name: product.name,
    model: product.model,
    category: product.category,
    image: product.image_data
      ? [product.image_data, product.hover_image_data || product.hover_image_url].filter(Boolean)
      : [product.image_url, product.hover_image_url].filter(Boolean),
    capacity: Number(product.capacity),
    capacityLabel: product.capacity_label,
    power: product.power,
    voltage: product.voltage,
    warranty: product.warranty,
    badge: product.badge,
    features: product.features || [],
    animationInterval: 5000,
    description: product.description,
    specifications: product.specifications || {},
    keyFeatures: product.detailed_key_features || [],
    applications: product.applications || [],
    what_included: product.what_included || [],
    warranty_support: product.warranty_support || [],
    hasVariants: product.has_variants,
    variants: variants.map((variant) => ({
      capacity: variant.capacity,
      capacityLabel: variant.capacity_label,
      model: variant.model,
      power: variant.power,
      voltage: variant.voltage,
      features: variant.features || [],
      description: variant.description,
      specifications: variant.specifications || {},
      keyFeatures: variant.key_features || [],
      applications: variant.applications || [],
    })),
  };
}
