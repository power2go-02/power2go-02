import { useMemo } from "react";
import { ProductCard } from "./ProductCard";
import { FEATURED_DISPLAY_ORDER, products as staticProducts } from "../data/products";
import { usePublishedProducts } from "../lib/usePublishedProducts";
import { Loader2 } from "lucide-react";
import { useSiteContent } from "../context/SiteContentContext";

interface ProductGridProps {
  filters: {
    category: string;
    capacity: string;
    sortBy: string;
    search?: string;
  };
}

export function ProductGrid({ filters }: ProductGridProps) {
  const content = useSiteContent("product_ui");
  const { products, isLoading, isDatabaseSource } = usePublishedProducts();

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (!isDatabaseSource) {
      result = FEATURED_DISPLAY_ORDER
        .map((id) => staticProducts.find((product) => product.id === id))
        .filter((product) => product !== undefined);
    }

    if (filters.category !== "all") {
      result = result.filter((p) => p.category === filters.category);
    }

    if (filters.capacity !== "all") {
      result = result.filter((p) => {
        if (filters.capacity === "small") return p.capacity < 5;
        if (filters.capacity === "medium") return p.capacity >= 5 && p.capacity < 10;
        if (filters.capacity === "large") return p.capacity >= 10 && p.capacity <= 20;
        if (filters.capacity === "xlarge") return p.capacity > 20;
        return true;
      });
    }

    if (filters.search) {
      const query = filters.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.model.toLowerCase().includes(query) ||
          (p.description && p.description.toLowerCase().includes(query))
      );
    }

    if (filters.sortBy === "capacity") {
      result.sort((a, b) => b.capacity - a.capacity);
    }

    return result;
  }, [filters, products, isDatabaseSource]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-500 font-medium">{content.loadingLabel}</span>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-gray-600">
          {content.showingPrefix} {filteredProducts.length} {filteredProducts.length === 1 ? content.productSingular : content.productPlural}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg">{content.noProductsLabel}</p>
          <p className="text-gray-400 mt-2">{content.adjustFiltersLabel}</p>
        </div>
      )}
    </div>
  );
}
