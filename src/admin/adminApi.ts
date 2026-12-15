import { supabase, isSupabaseConfigured } from "../lib/supabase";
import type {
  ContactMessage,
  DbProduct,
  DbProductDocument,
  DbProductVariant,
  WarrantyClaim,
  WarrantyRegistration,
} from "../lib/types";
import { products as initialProducts } from "../data/products";

export const MAX_IMAGE_UPLOAD_BYTES = 50 * 1024 * 1024;

function requireSupabase() {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured. Set its project URL and publishable key.");
  }
}

export async function fetchDbProducts(): Promise<DbProduct[]> {
  requireSupabase();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data || []) as DbProduct[];
}

export async function initializeCatalogIfNeeded(): Promise<void> {
  requireSupabase();
  const { data: setting, error: settingError } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "catalog_initialized")
    .maybeSingle();
  if (settingError) throw settingError;
  if (setting?.value?.initialized) return;

  const existingProducts = await fetchDbProducts();
  if (existingProducts.length === 0) {
    const catalog = initialProducts.map((product, index) => ({
      product_id: product.id,
      name: product.name,
      model: product.model,
      category: product.category,
      capacity: product.capacity,
      capacity_label: product.capacityLabel,
      power: product.power,
      voltage: product.voltage,
      warranty: product.warranty,
      badge: product.badge || "",
      features: product.features || [],
      image_url: product.image?.[0] || "",
      hover_image_url: product.image?.[1] || "",
      description: product.description || "",
      what_included: product.what_included || [],
      warranty_support: product.warranty_support || [],
      specifications: product.specifications || {},
      detailed_key_features: product.detailed_key_features || product.keyFeatures || [],
      applications: product.applications || [],
      has_variants: product.hasVariants || false,
      is_active: true,
      sort_order: index,
    }));
    const { data: inserted, error } = await supabase
      .from("products")
      .insert(catalog)
      .select("id, product_id");
    if (error) throw error;

    const variants = initialProducts.flatMap((product) => {
      const parent = inserted?.find((row) => row.product_id === product.id);
      if (!parent || !product.variants) return [];
      return product.variants.map((variant, index) => ({
        product_id: parent.id,
        capacity: variant.capacity,
        capacity_label: variant.capacityLabel,
        model: variant.model,
        power: variant.power,
        voltage: variant.voltage || "",
        features: variant.features,
        description: variant.description,
        specifications: variant.specifications,
        key_features: variant.keyFeatures,
        applications: variant.applications,
        sort_order: index,
      }));
    });
    if (variants.length > 0) {
      const { error: variantsError } = await supabase.from("product_variants").insert(variants);
      if (variantsError) throw variantsError;
    }
  }

  const { error } = await supabase
    .from("site_settings")
    .upsert({ key: "catalog_initialized", value: { initialized: true } });
  if (error) throw error;
  window.dispatchEvent(new Event("products-updated"));
}

export async function fetchDbProductVariants(productId: string): Promise<DbProductVariant[]> {
  requireSupabase();
  const { data, error } = await supabase
    .from("product_variants")
    .select("*")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data || []) as DbProductVariant[];
}

export async function createDbProduct(
  product: Omit<DbProduct, "id" | "created_at" | "updated_at">
): Promise<DbProduct> {
  requireSupabase();
  const { data, error } = await supabase
    .from("products")
    .insert(product)
    .select("*")
    .single();
  if (error) throw error;
  window.dispatchEvent(new Event("products-updated"));
  return data as DbProduct;
}

export async function updateDbProduct(id: string, updates: Partial<DbProduct>): Promise<void> {
  requireSupabase();
  const { error } = await supabase.from("products").update(updates).eq("id", id);
  if (error) throw error;
  window.dispatchEvent(new Event("products-updated"));
}

export async function deleteDbProduct(id: string): Promise<void> {
  requireSupabase();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
  window.dispatchEvent(new Event("products-updated"));
}

export async function createDbProductVariant(
  variant: Omit<DbProductVariant, "id" | "created_at">
): Promise<DbProductVariant> {
  requireSupabase();
  const { data, error } = await supabase
    .from("product_variants")
    .insert(variant)
    .select("*")
    .single();
  if (error) throw error;
  return data as DbProductVariant;
}

export async function updateDbProductVariant(
  id: string,
  updates: Partial<DbProductVariant>
): Promise<void> {
  requireSupabase();
  const { error } = await supabase.from("product_variants").update(updates).eq("id", id);
  if (error) throw error;
}

export async function deleteDbProductVariant(id: string): Promise<void> {
  requireSupabase();
  const { error } = await supabase.from("product_variants").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchDbProductDocuments(productId: string): Promise<DbProductDocument[]> {
  requireSupabase();
  const { data, error } = await supabase
    .from("product_documents")
    .select("*")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data || []) as DbProductDocument[];
}

export async function createDbProductDocument(
  document: Omit<DbProductDocument, "id" | "created_at" | "updated_at">
): Promise<DbProductDocument> {
  requireSupabase();
  const { data, error } = await supabase
    .from("product_documents")
    .insert(document)
    .select("*")
    .single();
  if (error) throw error;
  return data as DbProductDocument;
}

export async function updateDbProductDocument(
  id: string,
  updates: Partial<DbProductDocument>
): Promise<void> {
  requireSupabase();
  const { error } = await supabase.from("product_documents").update(updates).eq("id", id);
  if (error) throw error;
}

export async function deleteDbProductDocument(id: string): Promise<void> {
  requireSupabase();
  const { error } = await supabase.from("product_documents").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchWarrantyRegistrations(): Promise<WarrantyRegistration[]> {
  requireSupabase();
  const { data, error } = await supabase
    .from("warranty_registrations")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as WarrantyRegistration[];
}

export async function createWarrantyRegistration(
  registration: Omit<WarrantyRegistration, "id" | "created_at" | "warranty_status">
): Promise<void> {
  requireSupabase();
  const { error } = await supabase.from("warranty_registrations").insert(registration);
  if (error) throw error;
}

export async function updateWarrantyStatus(id: string, status: string): Promise<void> {
  requireSupabase();
  const { error } = await supabase
    .from("warranty_registrations")
    .update({ warranty_status: status })
    .eq("id", id);
  if (error) throw error;
}

export async function deleteWarrantyRegistration(id: string): Promise<void> {
  requireSupabase();
  const { error } = await supabase.from("warranty_registrations").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  requireSupabase();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as ContactMessage[];
}

export async function createContactMessage(
  message: Omit<ContactMessage, "id" | "created_at" | "is_read">
): Promise<{ emailSent: boolean; emailError?: string }> {
  requireSupabase();
  const { error } = await supabase.from("contact_messages").insert(message);
  if (error) throw error;

  try {
    const response = await fetch("/api/send-contact-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message),
    });
    const responseBody: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const detail =
        typeof responseBody === "object" &&
        responseBody !== null &&
        "error" in responseBody &&
        typeof responseBody.error === "string"
          ? responseBody.error
          : `Email service returned HTTP ${response.status}.`;
      throw new Error(detail);
    }
    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("success" in responseBody) ||
      responseBody.success !== true
    ) {
      throw new Error("The email API did not confirm delivery. Run the site with Vercel Functions enabled.");
    }

    return { emailSent: true };
  } catch (emailError) {
    const detail = emailError instanceof Error ? emailError.message : "Unknown email delivery error.";
    console.error("Contact message was saved, but its email notification failed:", emailError);
    return { emailSent: false, emailError: detail };
  }
}

export async function markMessageRead(id: string): Promise<void> {
  requireSupabase();
  const { error } = await supabase.from("contact_messages").update({ is_read: true }).eq("id", id);
  if (error) throw error;
}

export async function deleteContactMessage(id: string): Promise<void> {
  requireSupabase();
  const { error } = await supabase.from("contact_messages").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchWarrantyClaims(): Promise<WarrantyClaim[]> {
  requireSupabase();
  const { data, error } = await supabase
    .from("warranty_claims")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as WarrantyClaim[];
}

export async function createWarrantyClaim(
  claim: Omit<
    WarrantyClaim,
    "id" | "created_at" | "updated_at" | "claim_status" | "admin_notes"
  >
): Promise<void> {
  requireSupabase();
  const { error } = await supabase.from("warranty_claims").insert(claim);
  if (error) throw error;
}

export async function updateWarrantyClaimStatus(
  id: string,
  status: string,
  adminNotes?: string
): Promise<void> {
  requireSupabase();
  const updates: Partial<WarrantyClaim> = { claim_status: status };
  if (adminNotes !== undefined) updates.admin_notes = adminNotes;
  const { error } = await supabase.from("warranty_claims").update(updates).eq("id", id);
  if (error) throw error;
}

export async function deleteWarrantyClaim(id: string): Promise<void> {
  requireSupabase();
  const { error } = await supabase.from("warranty_claims").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchSiteContent(slug: string): Promise<Record<string, string> | null> {
  requireSupabase();
  const { data, error } = await supabase
    .from("site_content")
    .select("content")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return (data?.content as Record<string, string> | undefined) || null;
}

export async function fetchAllSiteContent(): Promise<Record<string, Record<string, string>>> {
  requireSupabase();
  const { data, error } = await supabase.from("site_content").select("slug, content");
  if (error) throw error;
  return Object.fromEntries(
    (data || []).map((row) => [row.slug, row.content as Record<string, string>])
  );
}

export async function saveSiteContent(
  slug: string,
  content: Record<string, string>
): Promise<void> {
  requireSupabase();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("Sign in is required to save website content.");

  const { error } = await supabase
    .from("site_content")
    .upsert({ slug, content, updated_by: user.id });
  if (error) throw error;
  window.dispatchEvent(new Event("site-content-updated"));
}

export async function uploadManagedImage(slotId: string, file: File): Promise<string> {
  requireSupabase();
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Choose a JPG, PNG, WebP, or GIF image.");
  }
  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error("Image must be 50 MB or smaller.");
  }

  const safeSlotId = slotId.replace(/[^a-zA-Z0-9._-]/g, "-");
  const extension = file.type.split("/")[1].replace("jpeg", "jpg");
  const path = `slots/${safeSlotId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage
    .from("site-images")
    .upload(path, file, { cacheControl: "3600", contentType: file.type, upsert: false });
  if (error) {
    if (error.message.toLowerCase().includes("bucket not found")) {
      throw new Error("Image storage is not set up. Run supabase/migrations/007_admin_site_images.sql in Supabase SQL Editor.");
    }
    throw error;
  }

  return supabase.storage.from("site-images").getPublicUrl(path).data.publicUrl;
}

export async function deleteManagedImage(slotId: string, imageUrl: string): Promise<boolean> {
  requireSupabase();
  const safeSlotId = slotId.replace(/[^a-zA-Z0-9._-]/g, "-");
  const publicUrl = new URL(supabase.storage.from("site-images").getPublicUrl("placeholder").data.publicUrl);
  const image = new URL(imageUrl);
  const publicPath = publicUrl.pathname.replace(/placeholder$/, "");
  const slotPath = `slots/${safeSlotId}/`;
  if (image.origin !== publicUrl.origin || !image.pathname.startsWith(`${publicPath}${slotPath}`)) {
    return false;
  }

  const fileName = decodeURIComponent(image.pathname.slice(`${publicPath}${slotPath}`.length));
  if (!fileName || fileName.includes("/")) return false;

  const { error } = await supabase.storage
    .from("site-images")
    .remove([`${slotPath}${fileName}`]);
  if (error) throw error;
  return true;
}

export async function uploadProductDocument(productId: number, file: File): Promise<string> {
  requireSupabase();
  const allowedTypes = new Set([
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ]);
  if (!allowedTypes.has(file.type)) {
    throw new Error("Choose a PDF, DOC, DOCX, XLS, or XLSX file.");
  }
  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error("Document must be 50 MB or smaller.");
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const path = `documents/product-${productId}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage
    .from("site-images")
    .upload(path, file, { cacheControl: "3600", contentType: file.type, upsert: false });
  if (error) {
    if (error.message.toLowerCase().includes("bucket not found")) {
      throw new Error("File storage is not set up. Confirm the site-images bucket exists.");
    }
    if (error.message.toLowerCase().includes("mime type")) {
      throw new Error("This file type is not enabled for storage. Run supabase/migrations/008_product_documents.sql.");
    }
    throw error;
  }

  return supabase.storage.from("site-images").getPublicUrl(path).data.publicUrl;
}

export async function lookupWarrantyBySerial(
  serialNumber: string
): Promise<WarrantyRegistration | null> {
  requireSupabase();
  const { data, error } = await supabase.rpc("public_lookup_warranty_by_serial", {
    p_serial_number: serialNumber,
  });
  if (error) throw error;
  if (!data || data.length === 0) return null;
  return data[0] as WarrantyRegistration;
}
