import { Facebook, Instagram, Linkedin, Mail, Phone, MapPin, Youtube, Twitter } from "lucide-react";
import { Link } from "react-router";
import logo from "figma:asset/5ce08c1df550714d0fc0aa9b66e97432a1986a84.png";
import { useSiteContent } from "../context/SiteContentContext";
import { useSiteImage } from "../context/SiteContentContext";

export function Footer() {
  const content = useSiteContent("global");
  const navigation = useSiteContent("navigation");
  const socialLinks = useSiteContent("social_links");
  const siteLogo = useSiteImage("brand.logo", logo);
  const productLinks = [
    { label: navigation.residentialLabel, to: navigation.productsFooterPath },
    { label: navigation.commercialLabel, to: navigation.commercialPath },
    { label: navigation.portableLabel, to: navigation.portablePath },
    { label: navigation.industrialLabel, to: navigation.industrialPath },
  ].filter((item) => item.label && item.to);
  const supportLinks = [
    { label: navigation.documentationLabel, to: navigation.documentationPath },
    { label: navigation.installationLabel, to: navigation.installationPath },
    { label: navigation.faqsLabel, to: navigation.faqsPath },
    { label: navigation.warrantyLabel, to: navigation.warrantyPath },
    { label: navigation.supportLabel, to: navigation.supportPath },
  ].filter((item) => item.label && item.to);

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            {siteLogo && <img src={siteLogo} alt="Power2Go" className="h-8 mb-4" />}
            <p className="text-gray-400 mb-6">
              {content.footerDescription}
            </p>
            <div className="flex gap-4">
              {socialLinks.linkedin && <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-[#0A66C2] transition-colors"><Linkedin className="h-5 w-5" /></a>}
              {socialLinks.youtube && <a href={socialLinks.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-[#FF0000] transition-colors"><Youtube className="h-5 w-5" /></a>}
              {socialLinks.facebook && <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-[#1877F2] transition-colors"><Facebook className="h-5 w-5" /></a>}
              {socialLinks.instagram && <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-[#E4405F] transition-colors"><Instagram className="h-5 w-5" /></a>}
              {socialLinks.twitter && <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" aria-label="X / Twitter" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-[#1DA1F2] transition-colors"><Twitter className="h-5 w-5" /></a>}
            </div>
          </div>

          {/* Products */}
          <div>
            <h3 className="text-white font-bold mb-4">{content.footerProductsTitle}</h3>
            <ul className="space-y-3">
              {productLinks.map((item) => <li key={item.to}><Link to={item.to} className="hover:text-blue-400 transition-colors">{item.label}</Link></li>)}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-bold mb-4">{content.footerSupportTitle}</h3>
            <ul className="space-y-3">
              {supportLinks.map((item) => <li key={item.to}><Link to={item.to} className="hover:text-blue-400 transition-colors">{item.label}</Link></li>)}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold mb-4">{content.footerContactTitle}</h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-blue-400 flex-shrink-0 mt-1" />
                <span>{content.footerAddress}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-blue-400 flex-shrink-0 mt-1" />
                <div className="flex flex-col">
                  <span>{content.footerPhoneKarachi}</span>
                  <span>{content.footerPhoneLahore}</span>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-blue-400 flex-shrink-0" />
                <span>{content.footerEmail}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} Power2Go. {content.copyrightText}
            </p>
            <div className="flex gap-6 text-sm">
              <Link to={navigation.privacyPath} className="hover:text-blue-400 transition-colors">{content.privacyLinkLabel}</Link>
              <Link to={navigation.termsPath} className="hover:text-blue-400 transition-colors">{content.termsLinkLabel}</Link>
              <Link to={navigation.cookiePath} className="hover:text-blue-400 transition-colors">{content.cookieLinkLabel}</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
