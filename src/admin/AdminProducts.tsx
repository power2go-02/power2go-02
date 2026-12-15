import { useState, useEffect, useRef } from "react";
import {
  fetchDbProducts,
  createDbProduct,
  updateDbProduct,
  deleteDbProduct,
  initializeCatalogIfNeeded,
  uploadManagedImage,
  fetchDbProductVariants,
  createDbProductVariant,
  updateDbProductVariant,
  deleteDbProductVariant,
  fetchDbProductDocuments,
  createDbProductDocument,
  updateDbProductDocument,
  deleteDbProductDocument,
  uploadProductDocument,
} from "./adminApi";
import type { DbProduct, DbProductDocument, DbProductVariant } from "../lib/types";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Loader2,
  Package,
  X,
  ChevronDown,
  ChevronUp,
  Crop,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useSearchParams } from "react-router";

type VariantForm = {
  id?: string;
  capacity: string;
  capacity_label: string;
  model: string;
  power: string;
  voltage: string;
  features: string;
  description: string;
  specifications: string;
  key_features: string;
  applications: string;
};

type DocumentForm = Omit<DbProductDocument, "id" | "product_id" | "created_at" | "updated_at"> & {
  id?: string;
};

function toVariantForm(variant: DbProductVariant): VariantForm {
  return {
    id: variant.id,
    capacity: variant.capacity,
    capacity_label: variant.capacity_label,
    model: variant.model,
    power: variant.power,
    voltage: variant.voltage,
    features: (variant.features || []).join(", "),
    description: variant.description || "",
    specifications: Object.entries(variant.specifications || {})
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n"),
    key_features: (variant.key_features || []).join("\n"),
    applications: (variant.applications || []).join("\n"),
  };
}

function parseLines(value: string): string[] {
  return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

function parseSpecifications(value: string): Record<string, string> {
  return Object.fromEntries(
    parseLines(value)
      .map((line) => {
        const separator = line.indexOf(":");
        return separator < 0
          ? null
          : [line.slice(0, separator).trim(), line.slice(separator + 1).trim()] as const;
      })
      .filter((entry): entry is readonly [string, string] => Boolean(entry?.[0]))
  );
}

const categories = [
  "residential",
  "commercial",
  "portable",
  "monitoring",
  "industrial",
];

const defaultFormData = {
  product_id: 0,
  name: "",
  model: "",
  category: "residential",
  capacity: 0,
  capacity_label: "",
  power: "",
  voltage: "",
  warranty: "",
  badge: "",
  features: "",
  image_url: "",
  hover_image_url: "",
  description: "",
  what_included: "",
  warranty_support: "",
  specifications: [{ key: "", value: "" }],
  detailed_key_features: "",
  applications: "",
  is_active: true,
};

export default function AdminProducts() {
  const [searchParams] = useSearchParams();
  const searchFromUrl = searchParams.get("search") || "";
  const [customProducts, setCustomProducts] = useState<DbProduct[]>([]);
  const [productSearch, setProductSearch] = useState(searchFromUrl);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<DbProduct | null>(null);
  const [formData, setFormData] = useState(defaultFormData);
  const [variantForms, setVariantForms] = useState<VariantForm[]>([]);
  const [originalVariantIds, setOriginalVariantIds] = useState<string[]>([]);
  const [documentForms, setDocumentForms] = useState<DocumentForm[]>([]);
  const [originalDocumentIds, setOriginalDocumentIds] = useState<string[]>([]);
  const [uploadingDocumentIndex, setUploadingDocumentIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState<string | null>(null);
  const [imageUploadError, setImageUploadError] = useState("");
  const [pendingCrop, setPendingCrop] = useState<{
    field: "image_url" | "hover_image_url";
    file: File;
  } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    general: true,
    specs: true,
    overview: true,
    technical: true,
    features: true,
    variants: true,
    documents: true,
  });

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    setProductSearch(searchFromUrl);
  }, [searchFromUrl]);

  async function loadProducts() {
    try {
      setLoading(true);
      await initializeCatalogIfNeeded();
      const data = await fetchDbProducts();
      setCustomProducts(data);
    } catch (err) {
      console.error("Failed to load products:", err);
      toast.error(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }

  function toggleSection(key: string) {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function openAddForm() {
    setEditingProduct(null);
    setFormData({ ...defaultFormData, product_id: Date.now() });
    setVariantForms([]);
    setOriginalVariantIds([]);
    setDocumentForms([]);
    setOriginalDocumentIds([]);
    setShowForm(true);
  }

  async function openEditForm(product: DbProduct) {
    setEditingProduct(product);
    try {
      const variants = await fetchDbProductVariants(product.id);
      setVariantForms(variants.map(toVariantForm));
      setOriginalVariantIds(variants.map((variant) => variant.id));
      const documents = await fetchDbProductDocuments(product.id);
      setDocumentForms(documents.map(({ product_id: _productId, created_at: _createdAt, updated_at: _updatedAt, ...document }) => document));
      setOriginalDocumentIds(documents.map((document) => document.id));
    } catch (error) {
      console.error("Failed to load product details for editing:", error);
      toast.error(error instanceof Error ? error.message : "Failed to load product details.");
      return;
    }
    const specs = product.specifications
      ? Object.entries(product.specifications).map(([key, value]) => ({ key, value }))
      : [{ key: "", value: "" }];
    setFormData({
      product_id: product.product_id,
      name: product.name,
      model: product.model,
      category: product.category,
      capacity: product.capacity,
      capacity_label: product.capacity_label,
      power: product.power,
      voltage: product.voltage,
      warranty: product.warranty,
      badge: product.badge,
      features: product.features?.join(", ") || "",
      image_url: product.image_url,
      hover_image_url: product.hover_image_url || "",
      description: product.description || "",
      what_included: product.what_included?.join("\n") || "",
      warranty_support: product.warranty_support?.join("\n") || "",
      specifications: specs.length > 0 ? specs : [{ key: "", value: "" }],
      detailed_key_features: product.detailed_key_features?.join("\n") || "",
      applications: product.applications?.join("\n") || "",
      is_active: product.is_active,
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingProduct(null);
    setFormData(defaultFormData);
    setVariantForms([]);
    setOriginalVariantIds([]);
    setDocumentForms([]);
    setOriginalDocumentIds([]);
  }

  function addSpecRow() {
    setFormData({
      ...formData,
      specifications: [...formData.specifications, { key: "", value: "" }],
    });
  }

  function removeSpecRow(index: number) {
    setFormData({
      ...formData,
      specifications: formData.specifications.filter((_, i) => i !== index),
    });
  }

  function updateSpecRow(index: number, field: "key" | "value", val: string) {
    const updated = [...formData.specifications];
    updated[index] = { ...updated[index], [field]: val };
    setFormData({ ...formData, specifications: updated });
  }

  async function handleImageUpload(
    field: "image_url" | "hover_image_url",
    file: File
  ): Promise<boolean> {
    setImageUploadError("");
    setUploadingImage(field);
    try {
      const url = await uploadManagedImage(`product-${formData.product_id}-${field}`, file);
      setFormData((current) => ({ ...current, [field]: url }));
      toast.success("Image uploaded. Save the product to publish it.");
      return true;
    } catch (error) {
      console.error("Failed to upload product image:", error);
      const message =
        error instanceof Error ? error.message : "Failed to upload product image.";
      setImageUploadError(message);
      toast.error(message);
      return false;
    } finally {
      setUploadingImage(null);
    }
  }

  async function handleCropApply(file: File): Promise<boolean> {
    if (!pendingCrop) return false;
    const uploaded = await handleImageUpload(pendingCrop.field, file);
    if (uploaded) setPendingCrop(null);
    return uploaded;
  }

  function chooseProductImage(field: "image_url" | "hover_image_url", file?: File) {
    if (!file) return;
    setImageUploadError("");
    setPendingCrop({ field, file });
  }

  async function handleDocumentUpload(index: number, file?: File) {
    if (!file) return;
    setUploadingDocumentIndex(index);
    try {
      const url = await uploadProductDocument(formData.product_id, file);
      setDocumentForms((current) =>
        current.map((document, documentIndex) =>
          documentIndex === index
            ? {
                ...document,
                file_url: url,
                file_size_label: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
              }
            : document
        )
      );
      toast.success("Document uploaded. Save the product to publish it.");
    } catch (error) {
      console.error("Failed to upload product document:", error);
      toast.error(error instanceof Error ? error.message : "Failed to upload document.");
    } finally {
      setUploadingDocumentIndex(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const specs: Record<string, string> = {};
      formData.specifications.forEach((s) => {
        if (s.key.trim()) specs[s.key.trim()] = s.value.trim();
      });

      const payload = {
        product_id: Number(formData.product_id),
        name: formData.name,
        model: formData.model,
        category: formData.category,
        capacity: Number(formData.capacity),
        capacity_label: formData.capacity_label,
        power: formData.power,
        voltage: formData.voltage,
        warranty: formData.warranty,
        badge: formData.badge,
        features: formData.features
          .split(",")
          .map((f) => f.trim())
          .filter((f) => f.length > 0),
        image_url: formData.image_url,
        hover_image_url: formData.hover_image_url,
        description: formData.description,
        what_included: formData.what_included
          .split("\n")
          .map((l) => l.trim())
          .filter((l) => l.length > 0),
        warranty_support: formData.warranty_support
          .split("\n")
          .map((l) => l.trim())
          .filter((l) => l.length > 0),
        specifications: specs,
        detailed_key_features: formData.detailed_key_features
          .split("\n")
          .map((l) => l.trim())
          .filter((l) => l.length > 0),
        applications: formData.applications
          .split("\n")
          .map((l) => l.trim())
          .filter((l) => l.length > 0),
        image_data: "",
        hover_image_data: "",
        has_variants: variantForms.length > 0,
        is_active: formData.is_active,
        sort_order: editingProduct ? editingProduct.sort_order : customProducts.length + 1,
      };

      let savedProduct: DbProduct;
      if (editingProduct) {
        await updateDbProduct(editingProduct.id, payload);
        savedProduct = { ...editingProduct, ...payload };
      } else {
        savedProduct = await createDbProduct(payload);
      }

      const persistedVariants = variantForms.map((variant, index) => {
        const {
          id: variantId,
          features,
          specifications,
          key_features,
          applications,
          ...fields
        } = variant;
        const variantPayload = {
          ...fields,
          product_id: savedProduct.id,
          features: features.split(",").map((value) => value.trim()).filter(Boolean),
          specifications: parseSpecifications(specifications),
          key_features: parseLines(key_features),
          applications: parseLines(applications),
          sort_order: index,
        };
        return { id: variantId, payload: variantPayload };
      });

      for (const variant of persistedVariants) {
        if (variant.id) {
          await updateDbProductVariant(variant.id, variant.payload);
        } else {
          await createDbProductVariant(variant.payload);
        }
      }

      const retainedIds = new Set(
        persistedVariants.flatMap((variant) => (variant.id ? [variant.id] : []))
      );
      for (const variantId of originalVariantIds) {
        if (!retainedIds.has(variantId)) await deleteDbProductVariant(variantId);
      }

      const retainedDocumentIds = new Set<string>();
      for (const [index, document] of documentForms.entries()) {
        const documentPayload = {
          document_type: document.document_type,
          capacity_key: document.capacity_key,
          title: document.title,
          description: document.description,
          file_url: document.file_url,
          file_size_label: document.file_size_label,
          updated_label: document.updated_label,
          product_id: savedProduct.id,
          sort_order: index,
        };
        if (document.id) {
          await updateDbProductDocument(document.id, documentPayload);
          retainedDocumentIds.add(document.id);
        } else {
          const created = await createDbProductDocument(documentPayload);
          retainedDocumentIds.add(created.id);
        }
      }

      for (const documentId of originalDocumentIds) {
        if (!retainedDocumentIds.has(documentId)) await deleteDbProductDocument(documentId);
      }

      window.dispatchEvent(new Event("products-updated"));
      toast.success(editingProduct ? "Product updated successfully" : "Product created successfully");
      closeForm();
      await loadProducts();
    } catch (err) {
      console.error("Failed to save product:", err);
      toast.error(
        err instanceof Error
          ? err.message
          : editingProduct
            ? "Failed to update product"
            : "Failed to create product"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      setDeletingId(id);
      await deleteDbProduct(id);
      toast.success("Product deleted successfully");
      await loadProducts();
    } catch (err) {
      toast.error("Failed to delete product");
    } finally {
      setDeletingId(null);
    }
  }

  function SectionHeader({ title, sectionKey }: { title: string; sectionKey: string }) {
    return (
      <button
        type="button"
        onClick={() => toggleSection(sectionKey)}
        className="flex w-full items-center justify-between border-b bg-gray-50 px-4 py-3 text-left"
      >
        <span className="text-sm font-semibold text-gray-900">{title}</span>
        {expandedSections[sectionKey] ? (
          <ChevronUp className="h-4 w-4 text-gray-500" />
        ) : (
          <ChevronDown className="h-4 w-4 text-gray-500" />
        )}
      </button>
    );
  }

  const selectClass =
    "flex h-9 w-full rounded-md border border-input bg-input-background px-3 py-1 text-base md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none";
  const filteredProducts = customProducts.filter((product) => {
    const term = productSearch.trim().toLocaleLowerCase();
    return !term || [
      product.name,
      product.model,
      product.category,
      product.capacity_label,
      product.power,
      product.badge,
      ...(product.features || []),
    ].some((value) => String(value || "").toLocaleLowerCase().includes(term));
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products Management</h1>
          <p className="mt-1 text-sm text-gray-500">
            Add, edit, and manage your website products
          </p>
        </div>
        <Button onClick={openAddForm} className="bg-green-600 hover:bg-green-700">
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      </div>

      {/* Products Table */}
      <div className="rounded-lg border bg-white shadow-sm">
        <div className="border-b px-6 py-4">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Products</h2>
          </div>
        </div>
        <div className="border-b px-6 py-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={productSearch}
              onChange={(event) => setProductSearch(event.target.value)}
              placeholder="Search products by name, model, or category..."
              aria-label="Search products"
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  <th className="px-6 py-3">Product</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {customProducts.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-400">
                      No products added yet.
                    </td>
                  </tr>
                )}
                {customProducts.length > 0 && filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-400">
                      No products match your search.
                    </td>
                  </tr>
                )}
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="font-medium text-gray-900">{product.name}</div>
                      <div className="text-xs text-gray-400">{product.model}</div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 capitalize text-gray-500">
                      {product.category}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          product.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {product.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditForm(product)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(product.id)}
                          disabled={deletingId === product.id}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          {deletingId === product.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={closeForm} />
          <div className="relative z-50 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-6 py-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingProduct ? "Edit Product" : "Create New Product"}
              </h3>
              <button onClick={closeForm} className="p-1 hover:bg-gray-100 rounded">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="divide-y">
              {/* Section 1: General Product Information */}
              <div>
                <SectionHeader title="1. General Product Information" sectionKey="general" />
                {expandedSections.general && (
                  <div className="space-y-4 px-6 py-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">
                        Product ID (Unique Number) *
                      </label>
                      <Input
                        type="number"
                        value={formData.product_id || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, product_id: Number(e.target.value) })
                        }
                        placeholder="Unique numeric ID (e.g. 1001)"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">
                        Category *
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) =>
                          setFormData({ ...formData, category: e.target.value })
                        }
                        className={selectClass}
                        required
                      >
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700">
                          Product Title *
                        </label>
                        <Input
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                          placeholder="e.g. P2G LV Energy Vault 25"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700">
                          Model Subtitle *
                        </label>
                        <Input
                          value={formData.model}
                          onChange={(e) =>
                            setFormData({ ...formData, model: e.target.value })
                          }
                          placeholder="e.g. LV 5 kWh"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">
                        Product Overview Description *
                      </label>
                      <Textarea
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({ ...formData, description: e.target.value })
                        }
                        placeholder="Enter full overview description..."
                        className="min-h-[80px]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700">
                          Main Image URL (View 1) *
                        </label>
                        <Input
                          value={formData.image_url}
                          onChange={(e) =>
                            setFormData({ ...formData, image_url: e.target.value })
                          }
                          placeholder="public/images/product-main.webp"
                        />
                        <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-blue-700">
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="sr-only"
                            disabled={uploadingImage !== null}
                            onChange={(event) => {
                              const file = event.currentTarget.files?.[0];
                              event.currentTarget.value = "";
                              chooseProductImage("image_url", file);
                            }}
                          />
                          <Crop className="h-4 w-4" />
                          {uploadingImage === "image_url" ? "Uploading..." : "Choose, crop & upload"}
                        </label>
                        {formData.image_url && (
                          <img src={formData.image_url} alt="Product main preview" className="h-20 rounded border object-contain" />
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700">
                          Hover Image URL (View 2)
                        </label>
                        <Input
                          value={formData.hover_image_url}
                          onChange={(e) =>
                            setFormData({ ...formData, hover_image_url: e.target.value })
                          }
                          placeholder="public/images/product-hover.webp"
                        />
                        <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-blue-700">
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="sr-only"
                            disabled={uploadingImage !== null}
                            onChange={(event) => {
                              const file = event.currentTarget.files?.[0];
                              event.currentTarget.value = "";
                              chooseProductImage("hover_image_url", file);
                            }}
                          />
                          <Crop className="h-4 w-4" />
                          {uploadingImage === "hover_image_url" ? "Uploading..." : "Choose, crop & upload"}
                        </label>
                        {formData.hover_image_url && (
                          <img src={formData.hover_image_url} alt="Product hover preview" className="h-20 rounded border object-contain" />
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-gray-500">Image uploads: JPG, PNG, WebP, or GIF; maximum 50 MB per image.</p>
                    {imageUploadError && (
                      <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                        Image upload failed: {imageUploadError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Section 2: Quick Specs & Capacity Options */}
              <div>
                <SectionHeader title="2. Quick Specs & Select Capacity Options" sectionKey="specs" />
                {expandedSections.specs && (
                  <div className="space-y-4 px-6 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700">
                          Quick Spec: Capacity *
                        </label>
                        <Input
                          value={formData.capacity_label}
                          onChange={(e) =>
                            setFormData({ ...formData, capacity_label: e.target.value })
                          }
                          placeholder="e.g. 5 kWh (1 Unit)"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700">
                          Quick Spec: Power *
                        </label>
                        <Input
                          value={formData.power}
                          onChange={(e) =>
                            setFormData({ ...formData, power: e.target.value })
                          }
                          placeholder="e.g. 2.5 kW"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700">
                          Quick Spec: Voltage *
                        </label>
                        <Input
                          value={formData.voltage}
                          onChange={(e) =>
                            setFormData({ ...formData, voltage: e.target.value })
                          }
                          placeholder="e.g. 51.2V"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700">
                          Quick Spec: Warranty *
                        </label>
                        <Input
                          value={formData.warranty}
                          onChange={(e) =>
                            setFormData({ ...formData, warranty: e.target.value })
                          }
                          placeholder="e.g. 5 Years"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700">
                          Badge
                        </label>
                        <Input
                          value={formData.badge}
                          onChange={(e) =>
                            setFormData({ ...formData, badge: e.target.value })
                          }
                          placeholder="e.g. Residential"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">
                        Features Tags (Comma-separated pills)
                      </label>
                      <Input
                        value={formData.features}
                        onChange={(e) =>
                          setFormData({ ...formData, features: e.target.value })
                        }
                        placeholder="Reliable, Space Saving, Easy Installation"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Section 3: Overview Tab Feature Lists */}
              <div>
                <SectionHeader title="3. Overview Tab Feature Lists & Badges" sectionKey="overview" />
                {expandedSections.overview && (
                  <div className="space-y-4 px-6 py-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">
                        What's Included Checklist (One per line)
                      </label>
                      <Textarea
                        value={formData.what_included}
                        onChange={(e) =>
                          setFormData({ ...formData, what_included: e.target.value })
                        }
                        placeholder={"P2G Energy Vault Unit\nInstallation Manual\nWarranty Certificate\nMounting Bracket\nBattery Connection Cables"}
                        className="min-h-[100px]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">
                        Warranty & Support Checklist (One per line)
                      </label>
                      <Textarea
                        value={formData.warranty_support}
                        onChange={(e) =>
                          setFormData({ ...formData, warranty_support: e.target.value })
                        }
                        placeholder={"5 Years Manufacturer Warranty\n24/7 Technical Support\nFree Installation Guidance\nApp Connectivity"}
                        className="min-h-[100px]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Section 4: Technical Specifications Tab */}
              <div>
                <SectionHeader title="4. Technical Specifications Tab (Table Fields)" sectionKey="technical" />
                {expandedSections.technical && (
                  <div className="space-y-4 px-6 py-4">
                    {formData.specifications.map((spec, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          value={spec.key}
                          onChange={(e) => updateSpecRow(idx, "key", e.target.value)}
                          placeholder="Table field name (e.g. Energy Capacity)"
                          className="flex-1"
                        />
                        <Input
                          value={spec.value}
                          onChange={(e) => updateSpecRow(idx, "value", e.target.value)}
                          placeholder="Value (e.g. 5 kWh)"
                          className="flex-1"
                        />
                        {formData.specifications.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeSpecRow(idx)}
                            className="text-red-500 hover:text-red-600 flex-shrink-0"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addSpecRow}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Spec Row
                    </Button>
                  </div>
                )}
              </div>

              {/* Section 5: Features & Applications Tab */}
              <div>
                <SectionHeader title="5. Features & Applications Tab" sectionKey="features" />
                {expandedSections.features && (
                  <div className="space-y-4 px-6 py-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">
                        Detailed Key Features List (One per line)
                      </label>
                      <Textarea
                        value={formData.detailed_key_features}
                        onChange={(e) =>
                          setFormData({ ...formData, detailed_key_features: e.target.value })
                        }
                        placeholder={"Space saving compact wall mount design\nHigh efficiency LFP cell battery technology\nEasy plug-and-play installation\nAutomatic protection against overcharge and short circuit"}
                        className="min-h-[100px]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">
                        Recommended Applications List (One per line)
                      </label>
                      <Textarea
                        value={formData.applications}
                        onChange={(e) =>
                          setFormData({ ...formData, applications: e.target.value })
                        }
                        placeholder={"Residential homes & apartments\nSmall offices & home workspaces\nSolar backup storage"}
                        className="min-h-[80px]"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="checkbox"
                        id="is_active"
                        checked={formData.is_active}
                        onChange={(e) =>
                          setFormData({ ...formData, is_active: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-gray-300"
                      />
                      <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                        Active (visible on site)
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* Product Page Capacity Variants */}
              <div>
                <SectionHeader title="6. Product Page Capacity Variants" sectionKey="variants" />
                {expandedSections.variants && (
                  <div className="space-y-5 px-6 py-4">
                    <p className="text-sm text-gray-500">
                      These options appear on the product detail page. Leave this list empty for a product without selectable capacities.
                    </p>
                    {variantForms.map((variant, index) => (
                      <div key={variant.id || `new-${index}`} className="space-y-3 rounded-lg border p-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-gray-900">Capacity option {index + 1}</h4>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setVariantForms((current) => current.filter((_, itemIndex) => itemIndex !== index))
                            }
                            aria-label={`Remove capacity option ${index + 1}`}
                            className="text-red-600"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid gap-3 md:grid-cols-2">
                          <Input
                            value={variant.capacity}
                            onChange={(event) =>
                              setVariantForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, capacity: event.target.value } : item
                              ))
                            }
                            placeholder="Variant key (e.g. 1-unit)"
                            required
                          />
                          <Input
                            value={variant.capacity_label}
                            onChange={(event) =>
                              setVariantForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, capacity_label: event.target.value } : item
                              ))
                            }
                            placeholder="Display label (e.g. 5 kWh (1 Unit))"
                            required
                          />
                          <Input
                            value={variant.model}
                            onChange={(event) =>
                              setVariantForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, model: event.target.value } : item
                              ))
                            }
                            placeholder="Model"
                          />
                          <Input
                            value={variant.power}
                            onChange={(event) =>
                              setVariantForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, power: event.target.value } : item
                              ))
                            }
                            placeholder="Power"
                          />
                          <Input
                            value={variant.voltage}
                            onChange={(event) =>
                              setVariantForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, voltage: event.target.value } : item
                              ))
                            }
                            placeholder="Voltage"
                          />
                          <Input
                            value={variant.features}
                            onChange={(event) =>
                              setVariantForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, features: event.target.value } : item
                              ))
                            }
                            placeholder="Feature tags, comma-separated"
                          />
                        </div>
                        <Textarea
                          value={variant.description}
                          onChange={(event) =>
                            setVariantForms((current) => current.map((item, itemIndex) =>
                              itemIndex === index ? { ...item, description: event.target.value } : item
                            ))
                          }
                          placeholder="Capacity-specific description"
                        />
                        <div className="grid gap-3 md:grid-cols-3">
                          <Textarea
                            value={variant.specifications}
                            onChange={(event) =>
                              setVariantForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, specifications: event.target.value } : item
                              ))
                            }
                            placeholder={"Specifications, one per line\nEnergy Capacity: 5 kWh"}
                          />
                          <Textarea
                            value={variant.key_features}
                            onChange={(event) =>
                              setVariantForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, key_features: event.target.value } : item
                              ))
                            }
                            placeholder={"Key features, one per line"}
                          />
                          <Textarea
                            value={variant.applications}
                            onChange={(event) =>
                              setVariantForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, applications: event.target.value } : item
                              ))
                            }
                            placeholder={"Applications, one per line"}
                          />
                        </div>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setVariantForms((current) => [
                          ...current,
                          {
                            capacity: "",
                            capacity_label: "",
                            model: "",
                            power: "",
                            voltage: "",
                            features: "",
                            description: "",
                            specifications: "",
                            key_features: "",
                            applications: "",
                          },
                        ])
                      }
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      Add Capacity Option
                    </Button>
                  </div>
                )}
              </div>

              {/* Product Downloads and Manuals */}
              <div>
                <SectionHeader title="7. More Files & User Manuals" sectionKey="documents" />
                {expandedSections.documents && (
                  <div className="space-y-5 px-6 py-4">
                    <p className="text-sm text-gray-500">
                      Add PDF or Office documents to More Files, and manuals to the User Manual button. You can upload a file or paste a public HTTPS link.
                    </p>
                    {documentForms.map((document, index) => (
                      <div key={document.id || `document-${index}`} className="space-y-3 rounded-lg border p-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-gray-900">
                            {document.document_type === "user_manual" ? "User Manual" : "More File"} {index + 1}
                          </h4>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Remove ${document.title || "document"}`}
                            className="text-red-600"
                            disabled={uploadingDocumentIndex !== null}
                            onClick={() =>
                              setDocumentForms((current) => current.filter((_, itemIndex) => itemIndex !== index))
                            }
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid gap-3 md:grid-cols-2">
                          <select
                            value={document.document_type}
                            onChange={(event) =>
                              setDocumentForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index
                                  ? { ...item, document_type: event.target.value as DocumentForm["document_type"] }
                                  : item
                              ))
                            }
                            className={selectClass}
                          >
                            <option value="more_file">More Files</option>
                            <option value="user_manual">User Manual</option>
                          </select>
                          <Input
                            value={document.title}
                            onChange={(event) =>
                              setDocumentForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, title: event.target.value } : item
                              ))
                            }
                            placeholder="Document title"
                            required
                          />
                          <Input
                            value={document.file_url}
                            onChange={(event) =>
                              setDocumentForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, file_url: event.target.value } : item
                              ))
                            }
                            type="url"
                            placeholder="Public HTTPS file URL"
                            required
                          />
                          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-blue-700">
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.xls,.xlsx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                              className="sr-only"
                              disabled={uploadingDocumentIndex !== null}
                              onChange={(event) => {
                                const file = event.currentTarget.files?.[0];
                                event.currentTarget.value = "";
                                if (file) void handleDocumentUpload(index, file);
                              }}
                            />
                            {uploadingDocumentIndex === index ? "Uploading..." : "Upload PDF or Office file"}
                          </label>
                          <Input
                            value={document.file_size_label}
                            onChange={(event) =>
                              setDocumentForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, file_size_label: event.target.value } : item
                              ))
                            }
                            placeholder="File size label (e.g. PDF, 4.8 MB)"
                          />
                          <Input
                            value={document.updated_label}
                            onChange={(event) =>
                              setDocumentForms((current) => current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, updated_label: event.target.value } : item
                              ))
                            }
                            placeholder="Updated label (e.g. Updated December 2026)"
                          />
                          {document.document_type === "user_manual" && (
                            <select
                              value={document.capacity_key}
                              onChange={(event) =>
                                setDocumentForms((current) => current.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, capacity_key: event.target.value } : item
                                ))
                              }
                              className={selectClass}
                            >
                              <option value="">All capacities</option>
                              {variantForms.map((variant) => (
                                <option key={variant.capacity} value={variant.capacity}>
                                  {variant.capacity_label || variant.capacity}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                        <Textarea
                          value={document.description}
                          onChange={(event) =>
                            setDocumentForms((current) => current.map((item, itemIndex) =>
                              itemIndex === index ? { ...item, description: event.target.value } : item
                            ))
                          }
                          placeholder="Short document description"
                        />
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setDocumentForms((current) => [
                          ...current,
                          {
                            document_type: "more_file",
                            capacity_key: "",
                            title: "",
                            description: "",
                            file_url: "",
                            file_size_label: "",
                            updated_label: "",
                            sort_order: current.length,
                          },
                        ])
                      }
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      Add File or Manual
                    </Button>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50">
                <Button type="button" variant="outline" onClick={closeForm}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving || uploadingImage !== null || uploadingDocumentIndex !== null}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  {editingProduct ? "Update Product" : "Save Full Product Record"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {pendingCrop && (
        <ProductImageCropper
          file={pendingCrop.file}
          uploading={uploadingImage !== null}
          onCancel={() => setPendingCrop(null)}
          onApply={handleCropApply}
        />
      )}
    </div>
  );
}

function ProductImageCropper({
  file,
  uploading,
  onCancel,
  onApply,
}: {
  file: File;
  uploading: boolean;
  onCancel: () => void;
  onApply: (file: File) => Promise<boolean>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [center, setCenter] = useState<{ x: number; y: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    const imageElement = new window.Image();
    imageElement.onload = () => {
      setImage(imageElement);
      setCenter({ x: imageElement.naturalWidth / 2, y: imageElement.naturalHeight / 2 });
      setZoom(1);
    };
    imageElement.onerror = () => setLoadError("This image could not be opened.");
    imageElement.src = objectUrl;
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const cropSize = image
    ? zoom >= 1
      ? (() => {
        const baseWidth = Math.min(image.naturalWidth, image.naturalHeight * (4 / 3));
        const width = baseWidth / zoom;
        return { width, height: width * (3 / 4) };
      })()
      : null
    : null;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !image) return;

    canvas.width = 800;
    canvas.height = 600;
    context.clearRect(0, 0, canvas.width, canvas.height);

    if (zoom < 1) {
      context.fillStyle = "#f3f4f6";
      context.fillRect(0, 0, canvas.width, canvas.height);
      const fitScale = Math.min(
        canvas.width / image.naturalWidth,
        canvas.height / image.naturalHeight
      );
      const scale = fitScale * zoom;
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      context.drawImage(
        image,
        (canvas.width - width) / 2,
        (canvas.height - height) / 2,
        width,
        height
      );
      return;
    }

    if (!center || !cropSize) return;
    const sourceX = Math.max(
      0,
      Math.min(image.naturalWidth - cropSize.width, center.x - cropSize.width / 2)
    );
    const sourceY = Math.max(
      0,
      Math.min(image.naturalHeight - cropSize.height, center.y - cropSize.height / 2)
    );
    context.drawImage(
      image,
      sourceX,
      sourceY,
      cropSize.width,
      cropSize.height,
      0,
      0,
      canvas.width,
      canvas.height
    );
  }, [image, center, cropSize, zoom]);

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    const previous = dragRef.current;
    const canvas = canvasRef.current;
    if (!previous || !canvas || !cropSize || !image) return;
    const rect = canvas.getBoundingClientRect();
    const deltaX = event.clientX - previous.x;
    const deltaY = event.clientY - previous.y;
    dragRef.current = { x: event.clientX, y: event.clientY };
    setCenter((current) => {
      if (!current) return current;
      return {
        x: Math.max(
          cropSize.width / 2,
          Math.min(image.naturalWidth - cropSize.width / 2, current.x - (deltaX * cropSize.width) / rect.width)
        ),
        y: Math.max(
          cropSize.height / 2,
          Math.min(image.naturalHeight - cropSize.height / 2, current.y - (deltaY * cropSize.height) / rect.height)
        ),
      };
    });
  }

  async function handleApply() {
    if (!image || processing || uploading) return;
    if (zoom >= 1 && (!center || !cropSize)) return;
    setProcessing(true);
    try {
      const output = document.createElement("canvas");
      const context = output.getContext("2d");
      if (!context) throw new Error("Could not prepare the cropped image.");

      if (zoom < 1) {
        output.width = 1600;
        output.height = 1200;
        context.fillStyle = "#f3f4f6";
        context.fillRect(0, 0, output.width, output.height);
        const fitScale = Math.min(
          output.width / image.naturalWidth,
          output.height / image.naturalHeight
        );
        const scale = fitScale * zoom;
        const width = image.naturalWidth * scale;
        const height = image.naturalHeight * scale;
        context.drawImage(
          image,
          (output.width - width) / 2,
          (output.height - height) / 2,
          width,
          height
        );
      } else {
        output.width = Math.min(2400, Math.round(cropSize!.width));
        output.height = Math.round(output.width * (3 / 4));
        const sourceX = Math.max(
          0,
          Math.min(image.naturalWidth - cropSize!.width, center!.x - cropSize!.width / 2)
        );
        const sourceY = Math.max(
          0,
          Math.min(image.naturalHeight - cropSize!.height, center!.y - cropSize!.height / 2)
        );
        context.drawImage(
          image,
          sourceX,
          sourceY,
          cropSize!.width,
          cropSize!.height,
          0,
          0,
          output.width,
          output.height
        );
      }
      const blob = await new Promise<Blob | null>((resolve) =>
        output.toBlob(resolve, "image/webp", 0.9)
      );
      if (!blob) throw new Error("Could not export the cropped image.");
      const croppedFile = new File(
        [blob],
        `${file.name.replace(/\.[^.]+$/, "")}-cropped.webp`,
        { type: "image/webp" }
      );
      await onApply(croppedFile);
    } catch (error) {
      console.error("Failed to crop product image:", error);
      toast.error(error instanceof Error ? error.message : "Failed to crop image.");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close image crop editor"
        className="absolute inset-0 bg-black/60"
        onClick={onCancel}
        disabled={uploading || processing}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-image-crop-title"
        className="relative z-10 w-full max-w-2xl rounded-xl bg-white p-5 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 id="product-image-crop-title" className="text-lg font-semibold text-gray-900">
              Crop and adjust product image
            </h2>
            <p className="text-sm text-gray-500">Drag to reposition. Use zoom to adjust the crop.</p>
          </div>
          <Button type="button" variant="ghost" onClick={onCancel} disabled={uploading || processing}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        {loadError ? (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{loadError}</p>
        ) : (
          <>
            <div className="overflow-hidden rounded-lg bg-gray-900">
              <canvas
                ref={canvasRef}
                className="mx-auto block aspect-[4/3] w-full max-h-[60vh] cursor-move touch-none object-contain"
                onPointerDown={(event) => {
                  dragRef.current = { x: event.clientX, y: event.clientY };
                  event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={handlePointerMove}
                onPointerUp={(event) => {
                  dragRef.current = null;
                  if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                    event.currentTarget.releasePointerCapture(event.pointerId);
                  }
                }}
                onPointerCancel={() => {
                  dragRef.current = null;
                }}
                aria-label="Drag image to adjust crop"
              />
            </div>
            <label className="mt-4 block space-y-2">
              <span className="flex items-center justify-between text-sm font-medium text-gray-700">
                <span>Zoom</span>
                <span>{zoom.toFixed(1)}×</span>
              </span>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={() => setZoom((current) => Math.max(0.5, current - 0.1))}
                  disabled={!image || uploading || processing || zoom <= 0.5}
                  aria-label="Zoom out"
                  title="Zoom out"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <input
                  type="range"
                  min="0.5"
                  max="3"
                  step="0.05"
                  value={zoom}
                  onChange={(event) => setZoom(Number(event.target.value))}
                  className="w-full accent-blue-600"
                  disabled={!image || uploading || processing}
                  aria-label="Image zoom"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={() => setZoom((current) => Math.min(3, current + 0.1))}
                  disabled={!image || uploading || processing || zoom >= 3}
                  aria-label="Zoom in"
                  title="Zoom in"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Zoom out</span>
                <button
                  type="button"
                  className="font-medium text-blue-600 hover:text-blue-700"
                  onClick={() => setZoom(1)}
                  disabled={!image || uploading || processing}
                >
                  Reset
                </button>
                <span>Zoom in</span>
              </div>
            </label>
          </>
        )}
        <div className="mt-5 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onCancel} disabled={uploading || processing}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => void handleApply()}
            disabled={!image || Boolean(loadError) || uploading || processing}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {(processing || uploading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Crop & Upload
          </Button>
        </div>
      </section>
    </div>
  );
}
