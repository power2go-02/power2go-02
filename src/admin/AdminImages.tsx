import { useEffect, useState } from "react";
import { Image, Loader2, RotateCcw, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { deleteManagedImage, fetchSiteContent, saveSiteContent, uploadManagedImage } from "./adminApi";
import { HIDDEN_SITE_IMAGE, siteImageSlots } from "../data/siteImages";

export default function AdminImages() {
  const [images, setImages] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busySlot, setBusySlot] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchSiteContent("site_images")
      .then((saved) => {
        if (active && saved) setImages(saved);
      })
      .catch((error: unknown) => {
        console.error("Failed to load managed images:", error);
        toast.error(error instanceof Error ? error.message : "Failed to load website images.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleUpload(slotId: string, file: File) {
    setBusySlot(slotId);
    try {
      const url = await uploadManagedImage(slotId, file);
      const updated = { ...images, [slotId]: url };
      await saveSiteContent("site_images", updated);
      setImages(updated);
      toast.success("Website image updated.");
    } catch (error) {
      console.error("Failed to upload website image:", error);
      toast.error(error instanceof Error ? error.message : "Failed to upload website image.");
    } finally {
      setBusySlot(null);
    }
  }

  async function handleReset(slotId: string) {
    setBusySlot(slotId);
    try {
      const updated = { ...images, [slotId]: "" };
      await saveSiteContent("site_images", updated);
      setImages(updated);
      toast.success("Default image restored.");
    } catch (error) {
      console.error("Failed to restore website image:", error);
      toast.error(error instanceof Error ? error.message : "Failed to restore website image.");
    } finally {
      setBusySlot(null);
    }
  }

  async function handleDelete(slotId: string) {
    const imageUrl = images[slotId];
    if (imageUrl === HIDDEN_SITE_IMAGE || !window.confirm("Remove this image from the website? Uploaded images in storage will also be deleted.")) {
      return;
    }

    setBusySlot(slotId);
    try {
      const updated = { ...images, [slotId]: HIDDEN_SITE_IMAGE };
      await saveSiteContent("site_images", updated);
      setImages(updated);
      if (imageUrl) {
        try {
          await deleteManagedImage(slotId, imageUrl);
        } catch (error) {
          console.error("Image was removed from the website but storage cleanup failed:", error);
          toast.error(
            `Image removed from the website, but its stored file could not be deleted: ${
              error instanceof Error ? error.message : "Unknown storage error."
            }`
          );
          return;
        }
      }
      toast.success("Image removed from the website.");
    } catch (error) {
      console.error("Failed to remove website image:", error);
      toast.error(error instanceof Error ? error.message : "Failed to remove website image.");
    } finally {
      setBusySlot(null);
    }
  }

  async function handleSaveUrl(slotId: string) {
    const url = images[slotId]?.trim() || "";
    if (url) {
      try {
        if (new URL(url).protocol !== "https:") throw new Error();
      } catch {
        toast.error("Enter a valid public HTTPS image URL.");
        return;
      }
    }

    setBusySlot(slotId);
    try {
      const updated = { ...images, [slotId]: url };
      await saveSiteContent("site_images", updated);
      setImages(updated);
      toast.success(url ? "Website image URL saved." : "Default image restored.");
    } catch (error) {
      console.error("Failed to save website image URL:", error);
      toast.error(error instanceof Error ? error.message : "Failed to save website image URL.");
    } finally {
      setBusySlot(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Website Images</h1>
        <p className="mt-1 text-sm text-gray-500">
          Change the logo, homepage hero, and product manuals here. Upload page hero images from Website Content, and product photos from Products.
        </p>
        <p className="mt-1 text-xs text-gray-500">Supported: JPG, PNG, WebP, GIF — maximum 50 MB per image.</p>
      </div>

      {loading ? (
        <div className="flex justify-center rounded-lg border bg-white py-16">
          <Loader2 className="h-7 w-7 animate-spin text-gray-400" />
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {siteImageSlots.map((slot) => {
            const isHidden = images[slot.id] === HIDDEN_SITE_IMAGE;
            const imageUrl = isHidden ? "" : images[slot.id] || slot.fallback;
            const isBusy = busySlot === slot.id;
            return (
              <article key={slot.id} className="overflow-hidden rounded-lg border bg-white">
                <div className="flex h-48 items-center justify-center bg-gray-50 p-4">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={slot.label}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <p className="text-sm text-gray-500">Image hidden on website</p>
                  )}
                </div>
                <div className="space-y-3 p-4">
                  <div>
                    <h2 className="font-semibold text-gray-900">{slot.label}</h2>
                    <p className="mt-1 text-xs text-gray-500">{slot.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex cursor-pointer">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="sr-only"
                        disabled={busySlot !== null}
                        onChange={(event) => {
                          const file = event.currentTarget.files?.[0];
                          event.currentTarget.value = "";
                          if (file) void handleUpload(slot.id, file);
                        }}
                      />
                      <span className="inline-flex h-9 items-center gap-2 rounded-md bg-blue-600 px-3 text-sm font-medium text-white hover:bg-blue-700">
                        {isBusy ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Upload className="h-4 w-4" />
                        )}
                        Upload image
                      </span>
                    </label>
                    {images[slot.id] && (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => void handleReset(slot.id)}
                        >
                          <RotateCcw className="h-4 w-4" />
                          Restore default
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => void handleDelete(slot.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete image
                        </Button>
                      </>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isBusy || isHidden}
                      onClick={() => void handleDelete(slot.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete image
                    </Button>
                  </div>
                  <div className="space-y-2 border-t pt-3">
                    <label className="block text-xs font-medium text-gray-600">
                      Or paste a public HTTPS image URL
                    </label>
                    <input
                      type="url"
                      value={isHidden ? "" : images[slot.id] || ""}
                      onChange={(event) =>
                        setImages((current) => ({ ...current, [slot.id]: event.target.value }))
                      }
                      placeholder="https://example.com/image.jpg"
                      className="h-9 w-full rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => void handleSaveUrl(slot.id)}
                    >
                      Save image URL
                    </Button>
                  </div>
                  {isHidden ? (
                    <p className="text-xs text-gray-400">This image is hidden. Restore the default or upload a replacement.</p>
                  ) : !images[slot.id] ? (
                    <p className="flex items-center gap-1 text-xs text-gray-400">
                      <Image className="h-3.5 w-3.5" />
                      Using the original website image
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
