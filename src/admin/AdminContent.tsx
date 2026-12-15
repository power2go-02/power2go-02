import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, Loader2, PanelsTopLeft, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { defaultSiteContent, siteContentSections } from "../data/siteContent";
import { fetchSiteContent, saveSiteContent, uploadManagedImage } from "./adminApi";
import { useSearchParams } from "react-router";

type EditableRow = Record<string, string>;

function parseCollection(value: string | undefined): EditableRow[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (row): row is EditableRow =>
        typeof row === "object" && row !== null && !Array.isArray(row)
    );
  } catch {
    return [];
  }
}

export default function AdminContent() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSection = searchParams.get("section");
  const contentSearch = (searchParams.get("search") || "").trim().toLocaleLowerCase();
  const [activeSlug, setActiveSlug] = useState<string>(
    siteContentSections.some((section) => section.slug === requestedSection)
      ? requestedSection!
      : siteContentSections[0].slug
  );
  const [content, setContent] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImageField, setUploadingImageField] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchSiteContent(activeSlug)
      .then((saved) => {
        if (active) {
          setContent({
            ...defaultSiteContent[activeSlug],
            ...(saved || {}),
          });
        }
      })
      .catch((error: unknown) => {
        console.error("Failed to load website content:", error);
        toast.error(error instanceof Error ? error.message : "Failed to load website content.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeSlug]);

  useEffect(() => {
    if (siteContentSections.some((section) => section.slug === requestedSection) && requestedSection !== activeSlug) {
      setActiveSlug(requestedSection!);
    }
  }, [requestedSection, activeSlug]);

  const activeSection = siteContentSections.find((section) => section.slug === activeSlug)!;
  const visibleFields = activeSection.fields.filter((field) => {
    if (!contentSearch) return true;
    return (
      field.label.toLocaleLowerCase().includes(contentSearch) ||
      field.key.toLocaleLowerCase().includes(contentSearch) ||
      (content[field.key] || "").toLocaleLowerCase().includes(contentSearch)
    );
  });

  async function handleSave() {
    for (const field of activeSection.fields) {
      const value = content[field.key]?.trim() || "";
      if (!field.type || !value) continue;

      try {
        if (field.type === "route") {
          if (!value.startsWith("/") || value.startsWith("//")) throw new Error();
        } else if ((field.type === "url" || field.type === "image") && new URL(value).protocol !== "https:") {
          throw new Error();
        }
      } catch {
        toast.error(
          field.type === "route"
            ? `${field.label} must start with one slash (for example, /about).`
            : `${field.label} must be a valid HTTPS URL.`
        );
        return;
      }
    }

    setSaving(true);
    try {
      await saveSiteContent(activeSlug, content);
      window.dispatchEvent(new Event("site-content-updated"));
      toast.success("Website content saved.");
    } catch (error) {
      console.error("Failed to save website content:", error);
      toast.error(error instanceof Error ? error.message : "Failed to save website content.");
    } finally {
      setSaving(false);
    }
  }

  async function handleImageUpload(fieldKey: string, file: File) {
    setUploadingImageField(fieldKey);
    try {
      const url = await uploadManagedImage(`${activeSlug}-${fieldKey}`, file);
      setContent((current) => ({ ...current, [fieldKey]: url }));
      toast.success("Image uploaded. Save Changes to publish it.");
    } catch (error) {
      console.error("Failed to upload page image:", error);
      toast.error(error instanceof Error ? error.message : "Failed to upload page image.");
    } finally {
      setUploadingImageField(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Website Content</h1>
        <p className="mt-1 text-sm text-gray-500">
          Edit page copy, shared navigation, repeated content cards, footer details, images, and social links.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="space-y-1 rounded-lg border bg-white p-3">
          {siteContentSections.map((section) => (
            <button
              key={section.slug}
              disabled={uploadingImageField !== null}
              onClick={() => {
                setActiveSlug(section.slug);
                setSearchParams({ section: section.slug });
              }}
              className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium ${
                activeSlug === section.slug
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <PanelsTopLeft className="h-4 w-4" />
              {section.title}
            </button>
          ))}
        </nav>

        <section className="rounded-lg border bg-white">
          <div className="flex items-center justify-between border-b px-6 py-4">
            <h2 className="text-lg font-semibold text-gray-900">{activeSection.title}</h2>
            <Button onClick={handleSave} disabled={loading || saving || uploadingImageField !== null}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Save Changes
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-7 w-7 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="grid gap-5 p-6 md:grid-cols-2">
              {visibleFields.length === 0 && (
                <p className="text-sm text-gray-500 md:col-span-2">No fields in this section match your search.</p>
              )}
              {visibleFields.map((field) => (
                <div key={field.key} className={field.collection ? "space-y-3 md:col-span-2" : "space-y-1.5"}>
                  <span className="text-sm font-medium text-gray-700">{field.label}</span>
                  {field.collection ? (() => {
                    const rows = parseCollection(content[field.key]);
                    const updateRows = (nextRows: EditableRow[]) =>
                      setContent((current) => ({ ...current, [field.key]: JSON.stringify(nextRows) }));
                    return (
                      <div className="space-y-3">
                        {rows.map((row, rowIndex) => (
                          <div key={rowIndex} className="rounded-md border p-4">
                            <div className="mb-3 flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-700">
                                {field.collection!.itemLabel} {rowIndex + 1}
                              </span>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => updateRows(rows.filter((_, index) => index !== rowIndex))}
                              >
                                <Trash2 className="mr-1 h-4 w-4" />
                                Remove
                              </Button>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                              {field.collection!.fields.map((itemField) => (
                                <label key={itemField.key} className="space-y-1.5">
                                  <span className="text-sm text-gray-600">{itemField.label}</span>
                                  {itemField.options ? (
                                    <select
                                      value={String(row[itemField.key] || "")}
                                      onChange={(event) => {
                                        const nextRows = [...rows];
                                        nextRows[rowIndex] = { ...row, [itemField.key]: event.target.value };
                                        updateRows(nextRows);
                                      }}
                                      className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm"
                                    >
                                      {itemField.options.map((option) => (
                                        <option key={option.value} value={option.value}>{option.label}</option>
                                      ))}
                                    </select>
                                  ) : itemField.multiline ? (
                                    <Textarea
                                      rows={3}
                                      value={String(row[itemField.key] || "")}
                                      onChange={(event) => {
                                        const nextRows = [...rows];
                                        nextRows[rowIndex] = { ...row, [itemField.key]: event.target.value };
                                        updateRows(nextRows);
                                      }}
                                    />
                                  ) : (
                                    <input
                                      type="text"
                                      value={String(row[itemField.key] || "")}
                                      onChange={(event) => {
                                        const nextRows = [...rows];
                                        nextRows[rowIndex] = { ...row, [itemField.key]: event.target.value };
                                        updateRows(nextRows);
                                      }}
                                      className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm"
                                    />
                                  )}
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => updateRows([
                            ...rows,
                            Object.fromEntries(
                              field.collection!.fields.map((itemField) => [
                                itemField.key,
                                itemField.options?.[0]?.value || "",
                              ])
                            ),
                          ])}
                        >
                          <Plus className="mr-1 h-4 w-4" />
                          Add {field.collection.itemLabel}
                        </Button>
                      </div>
                    );
                  })() : field.type === "image" ? (
                    <div className="space-y-3">
                      <input
                        type="url"
                        value={content[field.key] || ""}
                        onChange={(event) =>
                          setContent((current) => ({ ...current, [field.key]: event.target.value }))
                        }
                        placeholder="https://example.com/image.jpg"
                        className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <label className="inline-flex cursor-pointer">
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          className="sr-only"
                          disabled={uploadingImageField !== null || saving}
                          onChange={(event) => {
                            const file = event.currentTarget.files?.[0];
                            event.currentTarget.value = "";
                            if (file) void handleImageUpload(field.key, file);
                          }}
                        />
                        <span className="inline-flex h-9 items-center gap-2 rounded-md bg-blue-600 px-3 text-sm font-medium text-white hover:bg-blue-700">
                          {uploadingImageField === field.key ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Upload className="h-4 w-4" />
                          )}
                          Upload image
                        </span>
                      </label>
                      {content[field.key] && (
                        <img
                          src={content[field.key]}
                          alt={`${field.label} preview`}
                          className="h-32 w-full rounded-md border bg-gray-50 object-cover"
                        />
                      )}
                    </div>
                  ) : field.multiline ? (
                    <Textarea
                      rows={4}
                      value={content[field.key] || ""}
                      onChange={(event) =>
                        setContent((current) => ({ ...current, [field.key]: event.target.value }))
                      }
                    />
                  ) : (
                    <input
                      type={field.type === "url" ? "url" : "text"}
                      value={content[field.key] || ""}
                      onChange={(event) =>
                        setContent((current) => ({ ...current, [field.key]: event.target.value }))
                      }
                      className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
