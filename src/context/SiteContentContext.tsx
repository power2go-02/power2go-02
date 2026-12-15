import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { defaultSiteContent, type SiteContentValues } from "../data/siteContent";
import { HIDDEN_SITE_IMAGE } from "../data/siteImages";

type SiteContentMap = Record<string, SiteContentValues>;

const SiteContentContext = createContext<SiteContentMap>({});

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContentMap>({});

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;

    async function loadContent() {
      const { data, error } = await supabase.from("site_content").select("slug, content");
      if (error) {
        console.error("Failed to load website content:", error);
        return;
      }
      if (!active) return;
      const nextContent: SiteContentMap = {};
      for (const row of data || []) {
        nextContent[row.slug] = row.content as SiteContentValues;
      }
      setContent(nextContent);
    }

    loadContent();
    const channel = supabase
      .channel("public-site-content")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "site_content" },
        () => void loadContent()
      )
      .subscribe();
    window.addEventListener("site-content-updated", loadContent);
    return () => {
      active = false;
      window.removeEventListener("site-content-updated", loadContent);
      void supabase.removeChannel(channel);
    };
  }, []);

  return (
    <SiteContentContext.Provider value={content}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent(slug: string): SiteContentValues {
  const content = useContext(SiteContentContext);
  return {
    ...defaultSiteContent[slug],
    ...content[slug],
  };
}

export function useSiteImage(key: string, fallback: string): string {
  const image = useSiteContent("site_images")[key];
  if (image === HIDDEN_SITE_IMAGE) return "";
  return image || fallback;
}
