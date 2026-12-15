import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Loader2, Search } from "lucide-react";
import {
  fetchAllSiteContent,
  fetchContactMessages,
  fetchDbProducts,
  fetchWarrantyClaims,
  fetchWarrantyRegistrations,
} from "./adminApi";
import { defaultSiteContent, siteContentSections } from "../data/siteContent";
import type {
  ContactMessage,
  DbProduct,
  WarrantyClaim,
  WarrantyRegistration,
} from "../lib/types";

interface SearchResult {
  type: string;
  title: string;
  detail: string;
  to: string;
  id: string;
}

interface SearchData {
  products: DbProduct[];
  messages: ContactMessage[];
  registrations: WarrantyRegistration[];
  claims: WarrantyClaim[];
  content: Record<string, Record<string, string>>;
}

interface SearchDataCache {
  data: SearchData;
  expiresAt: number;
}

function searchText(value: unknown): string {
  return String(value ?? "").toLocaleLowerCase();
}

function getSnippet(value: unknown, query: string): string {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  const matchIndex = text.toLocaleLowerCase().indexOf(query.toLocaleLowerCase());
  if (matchIndex < 0) return text.slice(0, 110);
  const start = Math.max(0, matchIndex - 35);
  return `${start > 0 ? "…" : ""}${text.slice(start, start + 110)}${start + 110 < text.length ? "…" : ""}`;
}

function matches(query: string, values: unknown[]): boolean {
  const haystack = values.map(searchText).join(" ");
  return haystack.includes(query.toLocaleLowerCase());
}

function buildResults(
  query: string,
  data: {
    products: DbProduct[];
    messages: ContactMessage[];
    registrations: WarrantyRegistration[];
    claims: WarrantyClaim[];
    content: Record<string, Record<string, string>>;
  }
): SearchResult[] {
  const encodedQuery = encodeURIComponent(query);
  const results: SearchResult[] = [];

  data.products.filter((product) =>
    matches(query, [
      product.name,
      product.model,
      product.category,
      product.capacity_label,
      product.power,
      product.badge,
      ...(product.features || []),
    ])
  ).slice(0, 3).forEach((product) => {
    results.push({
      type: "Product",
      title: product.name,
      detail: `${product.model} · ${product.category}`,
      to: `/admin/products?search=${encodedQuery}`,
      id: `product-${product.id}`,
    });
  });

  data.messages.filter((message) =>
    matches(query, [message.name, message.email, message.phone, message.subject, message.message])
  ).slice(0, 3).forEach((message) => {
    results.push({
      type: "Message",
      title: message.subject || `Message from ${message.name}`,
      detail: `${message.name} · ${message.email}`,
      to: `/admin/messages?search=${encodedQuery}`,
      id: `message-${message.id}`,
    });
  });

  data.registrations.filter((registration) =>
    matches(query, [
      registration.full_name,
      registration.email,
      registration.phone,
      registration.serial_number,
      registration.product_model,
      registration.city,
    ])
  ).slice(0, 3).forEach((registration) => {
    results.push({
      type: "Warranty registration",
      title: registration.full_name,
      detail: `${registration.product_model} · Serial ${registration.serial_number}`,
      to: `/admin/warranties?tab=registrations&search=${encodedQuery}`,
      id: `registration-${registration.id}`,
    });
  });

  data.claims.filter((claim) =>
    matches(query, [
      claim.full_name,
      claim.email,
      claim.phone,
      claim.serial_number,
      claim.product_model,
      claim.claim_type,
      claim.issue_description,
    ])
  ).slice(0, 3).forEach((claim) => {
    results.push({
      type: "Warranty claim",
      title: `${claim.full_name} · ${claim.claim_type}`,
      detail: `${claim.product_model} · Serial ${claim.serial_number}`,
      to: `/admin/warranties?tab=claims&search=${encodedQuery}`,
      id: `claim-${claim.id}`,
    });
  });

  let contentMatches = 0;
  for (const section of siteContentSections) {
    const sectionContent = {
      ...defaultSiteContent[section.slug],
      ...(data.content[section.slug] || {}),
    };
    for (const field of section.fields) {
      const value = sectionContent[field.key] || "";
      if (!matches(query, [field.label, value])) continue;
      results.push({
        type: "Website content",
        title: `${section.title} · ${field.label}`,
        detail: getSnippet(value, query),
        to: `/admin/content?section=${encodeURIComponent(section.slug)}&search=${encodedQuery}`,
        id: `content-${section.slug}-${field.key}`,
      });
      contentMatches += 1;
      if (contentMatches >= 5) break;
    }
    if (contentMatches >= 5) break;
  }

  return results;
}

export default function AdminGlobalSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [open, setOpen] = useState(false);
  const searchDataCache = useRef<SearchDataCache | null>(null);

  useEffect(() => {
    const normalizedQuery = query.trim();
    if (normalizedQuery.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError("");
      return;
    }

    let active = true;
    const timeoutId = window.setTimeout(async () => {
      setSearching(true);
      setSearchError("");
      try {
        let data = searchDataCache.current && searchDataCache.current.expiresAt > Date.now()
          ? searchDataCache.current.data
          : null;
        if (!data) {
          const [products, messages, registrations, claims, content] = await Promise.all([
            fetchDbProducts(),
            fetchContactMessages(),
            fetchWarrantyRegistrations(),
            fetchWarrantyClaims(),
            fetchAllSiteContent(),
          ]);
          data = { products, messages, registrations, claims, content };
          searchDataCache.current = { data, expiresAt: Date.now() + 30_000 };
        }
        if (active) {
          setResults(buildResults(normalizedQuery, data));
        }
      } catch (error) {
        console.error("Admin search failed:", error);
        if (active) {
          setResults([]);
          setSearchError(error instanceof Error ? error.message : "Search failed. Please try again.");
        }
      } finally {
        if (active) setSearching(false);
      }
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [query]);

  function openResult(result: SearchResult) {
    setOpen(false);
    navigate(result.to);
  }

  return (
    <div className={`relative min-w-0 flex-1 max-w-xl ${open ? "z-50" : ""}`}>
      <label className="relative z-40 block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          placeholder="Search products, messages, warranties, and website content..."
          aria-label="Search admin records and website content"
          className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-10 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
        />
        {searching && <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-blue-600" />}
      </label>

      {open && query.trim().length >= 2 && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-30 cursor-default"
            aria-label="Close search results"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-lg border border-gray-200 bg-white py-2 shadow-xl">
            {searchError ? (
              <p className="px-4 py-3 text-sm text-red-600">{searchError}</p>
            ) : searching && results.length === 0 ? (
              <p className="px-4 py-3 text-sm text-gray-500">Searching admin records...</p>
            ) : results.length === 0 ? (
              <p className="px-4 py-3 text-sm text-gray-500">No matching products, messages, warranties, or website content.</p>
            ) : (
              results.map((result) => (
                <button
                  type="button"
                  key={result.id}
                  onClick={() => openResult(result)}
                  className="block w-full px-4 py-2.5 text-left hover:bg-blue-50 focus:bg-blue-50 focus:outline-none"
                >
                  <span className="block truncate text-sm font-medium text-gray-900">{result.title}</span>
                  <span className="mt-0.5 block truncate text-xs text-gray-500">{result.type} · {result.detail}</span>
                </button>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
