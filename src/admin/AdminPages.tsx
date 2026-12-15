import { ExternalLink, FileText } from "lucide-react";
import { Link } from "react-router";

type AdminPage = {
  title: string;
  path: string;
  previewPath?: string;
  section?: string;
  managerTo?: string;
  managerLabel?: string;
  access?: "Public" | "Sign-in required";
};

const pages: AdminPage[] = [
  { title: "Home", path: "/", section: "home" },
  { title: "Products", path: "/products", section: "products", managerTo: "/admin/products", managerLabel: "Manage products" },
  { title: "Product details", path: "/products/:id", previewPath: "/products", managerTo: "/admin/products", managerLabel: "Manage products" },
  { title: "Solutions", path: "/solutions", section: "page_solutions" },
  { title: "About Us", path: "/about", section: "about" },
  { title: "Services", path: "/services", section: "page_services" },
  { title: "Blog", path: "/blog", section: "page_blog" },
  { title: "Support", path: "/support", section: "page_support" },
  { title: "Contact", path: "/contact", section: "contact", managerTo: "/admin/messages", managerLabel: "Manage messages" },
  { title: "Documentation", path: "/documentation", section: "page_documentation" },
  { title: "Installation Guidance", path: "/installation-guidance", section: "page_installation" },
  { title: "FAQs", path: "/faqs", section: "page_faqs" },
  { title: "Residential Systems", path: "/residential-systems", section: "page_residential", managerTo: "/admin/products", managerLabel: "Manage products" },
  { title: "Commercial Solutions", path: "/commercial-solutions", section: "page_commercial", managerTo: "/admin/products", managerLabel: "Manage products" },
  { title: "Portable Solutions", path: "/portable-solutions", section: "page_portable", managerTo: "/admin/products", managerLabel: "Manage products" },
  { title: "Industrial Solutions", path: "/industrial-solutions", section: "page_industrial", managerTo: "/admin/products", managerLabel: "Manage products" },
  { title: "Warranty", path: "/warranty", section: "page_warranty", managerTo: "/admin/warranties", managerLabel: "Manage warranties" },
  { title: "Warranty Card", path: "/warranty-card", managerTo: "/admin/warranties", managerLabel: "Manage warranties" },
  { title: "Warranty Registration", path: "/warranty-registration", managerTo: "/admin/warranties", managerLabel: "Manage registrations" },
  { title: "Warranty Check", path: "/warranty-check", managerTo: "/admin/warranties", managerLabel: "Manage warranties" },
  { title: "Claims", path: "/claims", managerTo: "/admin/warranties", managerLabel: "Manage claims" },
  { title: "Privacy Policy", path: "/privacy", section: "page_privacy" },
  { title: "Terms of Service", path: "/terms", section: "page_terms" },
  { title: "Sign In", path: "/signin" },
  { title: "Sign Up", path: "/signup" },
  { title: "Forgot Password", path: "/forgot-password" },
  { title: "Update Password", path: "/update-password" },
  { title: "Profile", path: "/profile", access: "Sign-in required" },
];

export default function AdminPages() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Website Pages</h1>
        <p className="mt-1 text-sm text-gray-500">
          All website routes are listed here. Edit page copy, descriptions, and available hero images, or open the related workflow manager.
        </p>
      </header>

      <section className="overflow-hidden rounded-lg border bg-white">
        <div className="border-b px-6 py-4">
          <h2 className="font-semibold text-gray-900">{pages.length} pages</h2>
        </div>
        <div className="divide-y">
          {pages.map((page) => (
            <article key={page.path} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" />
                <div>
                  <h3 className="font-medium text-gray-900">{page.title}</h3>
                  <p className="text-sm text-gray-500">{page.path}</p>
                  {page.access && <p className="mt-1 text-xs text-amber-700">{page.access}</p>}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pl-8 sm:pl-0">
                {page.section && (
                  <Link
                    to={`/admin/content?section=${encodeURIComponent(page.section)}`}
                    className="inline-flex h-9 items-center rounded-md border px-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Edit page content
                  </Link>
                )}
                {page.managerTo && (
                  <Link
                    to={page.managerTo}
                    className="inline-flex h-9 items-center rounded-md border px-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    {page.managerLabel}
                  </Link>
                )}
                <Link
                  to={page.previewPath || page.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-md bg-blue-600 px-3 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Open page
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
