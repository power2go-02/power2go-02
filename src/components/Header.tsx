import { Menu, Search, User, X } from "lucide-react";
import { Button } from "./ui/button";
import { Link, useNavigate } from "react-router";
import logo from "figma:asset/77747af3103ef2d86e83f2259cd8a89b07a206af.png";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useSiteContent, useSiteImage } from "../context/SiteContentContext";

export function Header() {
  const navigation = useSiteContent("navigation");
  const siteLogo = useSiteImage("brand.logo", logo);
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  useAuth();
  const navigationItems = [
    { label: navigation.homeLabel, to: navigation.homePath },
    { label: navigation.aboutLabel, to: navigation.aboutPath },
    { label: navigation.solutionsLabel, to: navigation.solutionsPath },
    { label: navigation.productsLabel, to: navigation.productsPath },
    { label: navigation.servicesLabel, to: navigation.servicesPath },
    { label: navigation.blogLabel, to: navigation.blogPath },
    { label: navigation.contactLabel, to: navigation.contactPath },
  ].filter((item) => item.label && item.to);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" onClick={() => setMobileMenuOpen(false)}>
              {siteLogo && <img src={siteLogo} alt="Power2Go" className="h-12" />}
            </Link>
          </div>

          {/* Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {navigationItems.map((item) => (
              <Link key={item.to} to={item.to} className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-0 sm:gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              className="flex"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label={navigation.searchLabel}
            >
              <Search className="h-5 w-5" />
            </Button>
            <Link to="/profile">
              <Button variant="ghost" size="icon" aria-label={navigation.accountLabel}>
                <User className="h-5 w-5" />
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              size="icon" 
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : navigation.menuLabel}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      {searchOpen && (
        <div className="absolute top-16 left-0 right-0 bg-white border-b border-gray-200 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={navigation.searchPlaceholder}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  autoFocus
                />
              </div>
              <Button
                type="submit"
                variant="default"
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {navigation.searchLabel}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSearchOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[60] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Navigation Sidebar */}
      <div
        className={`
          lg:hidden fixed top-0 bottom-0 right-0 bg-white shadow-2xl transition-transform duration-300 ease-in-out w-full
          ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
        style={{ 
          zIndex: 61
        }}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">{navigation.menuLabel}</h2>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Sidebar Content */}
        <nav className="px-4 py-4 space-y-1 overflow-y-auto" style={{ height: 'calc(100vh - 65px)' }}>
          {navigationItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="block px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}

          {/* Mobile action buttons */}
          <div className="pt-4 border-t border-gray-200 space-y-2">
            <button 
              type="button"
              className="flex items-center w-full px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
              onClick={() => { setSearchOpen(true); setMobileMenuOpen(false); }}
            >
              <Search className="h-5 w-5 mr-3" />
              <span className="font-medium">{navigation.searchLabel}</span>
            </button>
            <Link 
              to="/profile"
              className="flex items-center w-full px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              <User className="h-5 w-5 mr-3" />
              <span className="font-medium">{navigation.accountLabel}</span>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
