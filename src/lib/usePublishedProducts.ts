import { useEffect, useState } from "react";
import { products as staticProducts } from "../data/products";
import { supabase, isSupabaseConfigured } from "./supabase";
import { mapDbProduct } from "./productMapping";
import type { DbProduct, DbProductVariant, Product } from "./types";

export function usePublishedProducts() {
  const [products, setProducts] = useState<Product[]>(
    isSupabaseConfigured ? [] : staticProducts
  );
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [isDatabaseSource, setIsDatabaseSource] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;

    async function loadProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (!active) return;
      if (error) {
        console.error("Failed to load products from database:", error);
        setProducts(staticProducts);
        setIsDatabaseSource(false);
      } else {
        const dbProducts = (data || []) as DbProduct[];
        const { data: variants, error: variantsError } = dbProducts.length
          ? await supabase
              .from("product_variants")
              .select("*")
              .in("product_id", dbProducts.map((product) => product.id))
              .order("sort_order", { ascending: true })
          : { data: [], error: null };

        if (!active) return;
        if (variantsError) {
          console.error("Failed to load product variants from database:", variantsError);
          setProducts(staticProducts);
          setIsDatabaseSource(false);
        } else {
          const dbVariants = (variants || []) as DbProductVariant[];
          setProducts(
            dbProducts.map((product) =>
              mapDbProduct(
                product,
                dbVariants.filter((variant) => variant.product_id === product.id)
              )
            )
          );
          setIsDatabaseSource(true);
        }
      }
      setIsLoading(false);
    }

    loadProducts();
    const channel = supabase
      .channel(`published-products-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => void loadProducts()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "product_variants" },
        () => void loadProducts()
      )
      .subscribe();
    window.addEventListener("products-updated", loadProducts);
    return () => {
      active = false;
      window.removeEventListener("products-updated", loadProducts);
      void supabase.removeChannel(channel);
    };
  }, []);

  return { products, isLoading, isDatabaseSource };
}
