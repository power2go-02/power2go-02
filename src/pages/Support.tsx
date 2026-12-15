import { Book, Download, MessageCircle, Phone, Mail, Clock, Search, FileText, Video, HelpCircle } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Link } from "react-router";
import { useState } from "react";
import { useSiteContent } from "../context/SiteContentContext";
import {
  defaultSupportChannels,
  defaultSupportFaqs,
  defaultSupportResources,
  parseSiteContentCollection,
} from "../data/siteContent";

export default function Support() {
  const content = useSiteContent("page_support");
  const [searchQuery, setSearchQuery] = useState("");

  const supportChannels = parseSiteContentCollection(content.supportChannels, defaultSupportChannels);
  const resources = parseSiteContentCollection(content.supportResources, defaultSupportResources);
  const faqs = parseSiteContentCollection(content.supportFaqs, defaultSupportFaqs);

  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative h-[400px] bg-gradient-to-br from-blue-600 to-cyan-600 text-white" style={content.heroImage ? { backgroundImage: `linear-gradient(rgba(0,0,0,.2),rgba(0,0,0,.2)),url("${content.heroImage}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
            {content.title}
          </h1>
          <p className="text-xl md:text-2xl text-blue-50 max-w-3xl mb-8">
            {content.description}
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder={content.searchPlaceholder}
                className="w-full pl-12 pr-4 py-6 text-lg bg-white text-gray-900 border-0 focus:ring-2 focus:ring-white"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Support Channels */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {content.channelsTitle}
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              {content.channelsDescription}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {supportChannels.map((channel, index) => (
              <div
                key={index}
                className="min-w-0 rounded-lg border border-gray-200 bg-white p-5 text-center transition-shadow duration-300 hover:shadow-xl sm:p-8"
              >
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  {channel.kind === "phone" ? <Phone className="w-8 h-8 text-blue-600" /> : channel.kind === "email" ? <Mail className="w-8 h-8 text-blue-600" /> : <MessageCircle className="w-8 h-8 text-blue-600" />}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {channel.title}
                </h3>
                <p className="text-gray-600 mb-4">
                  {channel.description}
                </p>
                <div className="mb-2 break-words text-lg font-semibold text-blue-600">
                  {channel.detail}
                </div>
                <div className="flex items-center justify-center text-sm text-gray-500">
                  <Clock className="w-4 h-4 mr-1" />
                  {channel.availability}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Resources Section */}
      <section className="py-16 md:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {content.resourcesTitle}
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              {content.resourcesDescription}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {resources.map((resource, index) => (
              <div
                key={index}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center mb-4">
                  {resource.kind === "manual" ? <Book className="w-6 h-6 text-cyan-600" /> : resource.kind === "video" ? <Video className="w-6 h-6 text-cyan-600" /> : resource.kind === "specs" ? <FileText className="w-6 h-6 text-cyan-600" /> : <Download className="w-6 h-6 text-cyan-600" />}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {resource.title}
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  {resource.description}
                </p>
                <Button variant="outline" className="w-full border-blue-600 text-blue-600 hover:bg-blue-50">
                  {resource.action}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {content.faqTitle}
            </h2>
            <p className="text-lg text-gray-600">
              {content.faqDescription}
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-white border border-gray-200 rounded-lg overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <HelpCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    <span className="font-semibold text-gray-900">
                      {faq.question}
                    </span>
                  </div>
                  <div className={`transform transition-transform ${openFaq === index ? 'rotate-180' : ''}`}>
                    <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-4 pt-2 bg-gray-50 border-t border-gray-200">
                    <p className="text-gray-700 leading-relaxed pl-9">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-blue-600 to-cyan-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            {content.ctaTitle}
          </h2>
          <p className="text-lg text-blue-50 mb-8">
            {content.ctaDescription}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/contact">
              <Button className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-6 text-lg">
                {content.contactButtonLabel}
              </Button>
            </Link>
            <Button variant="outline" className="border-white text-white hover:bg-white/10 px-8 py-6 text-lg">
              {content.scheduleCallLabel}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
