export type SiteContentValues = Record<string, string>;

export interface SiteContentField {
  key: string;
  label: string;
  multiline?: boolean;
  type?: "url" | "route";
  collection?: {
    itemLabel: string;
    fields: Array<{
      key: string;
      label: string;
      multiline?: boolean;
      options?: Array<{ value: string; label: string }>;
    }>;
  };
}

export interface SiteContentSection {
  slug: string;
  title: string;
  fields: SiteContentField[];
}

export interface FaqItem {
  category: string;
  question: string;
  answer: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  featured: string;
}

export interface WarrantyPlanContent {
  name: string;
  duration: string;
  color: string;
  features: string;
  systems: string;
}

export const defaultWarrantyPlans: WarrantyPlanContent[] = [
  {
    name: "Residential Standard",
    duration: "10 Years",
    color: "blue",
    features: "10-year product warranty\nPerformance guarantee (80% capacity)\nFree parts replacement\nLabor coverage included\nRemote diagnostics\nAnnual system checkup\n24/7 technical support\nMobile app monitoring",
    systems: "Residential Systems\nPortable Solutions",
  },
  {
    name: "Commercial",
    duration: "5 Years",
    color: "cyan",
    features: "5-year comprehensive warranty\nPerformance guarantee (85% capacity)\nPriority parts replacement\nOn-site service included\nQuarterly system inspections\nPreventive maintenance\nDedicated account manager\nAdvanced analytics",
    systems: "Commercial Solutions",
  },
  {
    name: "Industrial",
    duration: "5 Years",
    color: "purple",
    features: "5-year industrial warranty\nPerformance guarantee (85% capacity)\n4-hour response time\nHot-swap component support\nMonthly system optimization\nLoad testing and certification\n24/7 priority support line\nPredictive maintenance AI",
    systems: "Industrial Solutions",
  },
];

export const defaultSupportChannels = [
  { kind: "phone", title: "Phone Support", description: "Talk to our expert team", detail: "+92-300-1234567", availability: "Mon-Fri, 9 AM - 6 PM PKT" },
  { kind: "email", title: "Email Support", description: "Get detailed assistance", detail: "support@power2go.energy", availability: "Response within 24 hours" },
  { kind: "chat", title: "Live Chat", description: "Instant help online", detail: "Start Chat", availability: "Mon-Sat, 9 AM - 8 PM PKT" },
];

export const defaultSupportResources = [
  { kind: "manual", title: "User Manuals", description: "Comprehensive guides for all our products with installation and operation instructions.", action: "Download Manuals" },
  { kind: "video", title: "Video Tutorials", description: "Step-by-step video guides covering installation, setup, and troubleshooting.", action: "Watch Videos" },
  { kind: "specs", title: "Technical Specs", description: "Detailed technical specifications and datasheets for all product models.", action: "View Specs" },
  { kind: "download", title: "Software & Firmware", description: "Latest software updates, mobile apps, and firmware for your energy systems.", action: "Download Now" },
];

export const defaultSupportFaqs = [
  { question: "How long does installation take?", answer: "Professional installation typically takes 4-8 hours depending on the system size and complexity. Our certified installers will work efficiently to minimize disruption." },
  { question: "What warranty coverage do you offer?", answer: "All Power2Go systems come with a comprehensive 10-year warranty covering defects and performance. Extended warranty options are available up to 15 years." },
  { question: "Can I expand my system later?", answer: "Yes! Our modular systems are designed for easy expansion. You can add additional battery modules as your energy needs grow." },
  { question: "What maintenance is required?", answer: "Power2Go systems require minimal maintenance. We recommend an annual inspection by a certified technician and regular monitoring through our mobile app." },
  { question: "How do I monitor my system?", answer: "Use the Power2Go mobile app (iOS and Android) to monitor your system in real-time, view energy usage, and receive alerts." },
  { question: "What happens during a power outage?", answer: "Your Power2Go system automatically switches to battery power within milliseconds, keeping your essential appliances running seamlessly." },
];

export const defaultFaqItems: FaqItem[] = [
  { category: "general", question: "What is Power2Go and what products do you offer?", answer: "Power2Go is a leading manufacturer of advanced energy storage solutions. We offer a comprehensive range of products including residential battery systems, commercial energy storage solutions, industrial-scale systems, and portable power stations. Our products are designed to provide reliable, efficient, and sustainable energy storage for various applications." },
  { category: "general", question: "How long does a Power2Go battery system last?", answer: "Power2Go battery systems are designed for longevity with a typical lifespan of 10-15 years depending on usage patterns and maintenance. Our lithium iron phosphate (LiFePO4) batteries can handle 6000+ charge cycles while maintaining 80% capacity. We provide a comprehensive warranty covering performance degradation over time." },
  { category: "technical", question: "What is the efficiency of Power2Go battery systems?", answer: "Our battery systems achieve industry-leading round-trip efficiency of 95-97%. This means that for every 100 kWh stored, you can retrieve 95-97 kWh for use. The integrated Battery Management System (BMS) optimizes charging and discharging to maintain peak efficiency throughout the system's lifetime." },
  { category: "technical", question: "Can I monitor my system remotely?", answer: "Yes! All Power2Go systems come with advanced monitoring capabilities. Our mobile app and web dashboard provide real-time data on energy production, consumption, battery status, and system performance. You can monitor your system from anywhere in the world with an internet connection." },
  { category: "technical", question: "Are Power2Go systems compatible with solar panels?", answer: "Absolutely! Power2Go battery systems are designed to integrate seamlessly with solar panel installations from any manufacturer. Our systems support both AC and DC coupling configurations, making them compatible with new and existing solar setups. We provide complete hybrid solutions for maximum energy independence." },
  { category: "installation", question: "How long does installation take?", answer: "A typical residential installation takes 4-8 hours, depending on system size and complexity. Commercial installations may take 1-3 days. Installation must be performed by certified professionals. We work with a network of certified installers across Pakistan who are trained specifically on Power2Go systems." },
  { category: "installation", question: "Do I need special permits for installation?", answer: "Yes, most locations require electrical permits and inspections for battery system installations. Our certified installers handle all permit applications and ensure compliance with local building codes and regulations. Requirements vary by location, but we guide you through the entire process." },
  { category: "installation", question: "Can the system be installed outdoors?", answer: "Power2Go offers both indoor and outdoor-rated systems. Our outdoor models feature IP65-rated enclosures that protect against dust and water ingress. Indoor installations require adequate ventilation and temperature control. Your installer will assess your site and recommend the best configuration for your needs." },
  { category: "warranty", question: "What warranty do you provide?", answer: "We offer a comprehensive 10-year warranty on all residential systems and 5-year warranty on commercial/industrial systems. The warranty covers manufacturing defects, component failures, and performance degradation below specified thresholds (typically 80% capacity retention). Extended warranty options are available up to 15 years." },
  { category: "warranty", question: "What does the warranty cover?", answer: "Our warranty covers all system components including battery cells, BMS, inverter, and mounting hardware. It includes free replacement of defective parts, labor costs for repairs, and performance guarantees. The warranty does not cover damage from improper installation, unauthorized modifications, or force majeure events." },
  { category: "warranty", question: "How do I claim warranty service?", answer: "To claim warranty service, contact our support team via phone, email, or through the mobile app. Provide your system serial number and description of the issue. Our technical team will diagnose the problem remotely if possible. If physical service is required, we dispatch certified technicians within 48-72 hours." },
  { category: "pricing", question: "How much does a Power2Go system cost?", answer: "Pricing varies based on system capacity and configuration. Residential systems start from PKR 450,000 for a 5kWh system and range up to PKR 2,500,000+ for larger installations. Commercial systems are quoted based on specific requirements. Contact our sales team for a detailed quote tailored to your energy needs." },
  { category: "pricing", question: "Are there financing options available?", answer: "Yes, we partner with leading financial institutions to offer flexible financing options. These include 0% installment plans for up to 12 months, low-interest loans for 24-60 months, and leasing options for commercial customers. Financing availability and terms depend on creditworthiness and system size." },
  { category: "pricing", question: "What is included in the price?", answer: "The system price includes all hardware components (battery modules, BMS, inverter, mounting equipment), monitoring software subscription for 2 years, standard installation by certified professionals, and warranty coverage. Additional costs may include extended warranties, electrical upgrades, or premium monitoring features." },
  { category: "general", question: "How do I maintain my Power2Go system?", answer: "Power2Go systems require minimal maintenance. We recommend quarterly visual inspections, annual professional servicing, and keeping firmware updated (automatic via WiFi). The BMS continuously monitors system health and alerts you to any issues. Regular cleaning of ventilation areas and checking connections ensures optimal performance." },
  { category: "technical", question: "What happens during a power outage?", answer: "During a grid outage, Power2Go systems with backup functionality automatically switch to battery power within milliseconds (typically <10ms). Your critical loads continue operating seamlessly. The system prioritizes essential appliances and manages available battery capacity intelligently. When grid power returns, the system automatically reconnects." },
  { category: "general", question: "Can I expand my system later?", answer: "Yes! Power2Go systems are designed with expandability in mind. You can add battery modules to increase capacity or add additional inverters for more power. Our modular architecture allows systems to grow with your needs. Consult with our technical team to ensure compatibility and proper system configuration." },
  { category: "technical", question: "What safety features are included?", answer: "Safety is our top priority. Every system includes multiple protection layers: overcharge/over-discharge protection, temperature monitoring and thermal management, short-circuit protection, ground fault protection, arc fault detection, and automatic emergency shutdown. Our BMS continuously monitors all safety parameters 24/7." },
];

export const defaultBlogPosts: BlogPost[] = [
  { id: "1", title: "The Future of Residential Energy Storage in Pakistan", excerpt: "Explore how energy storage systems are transforming homes across Pakistan and reducing electricity costs.", category: "Industry News", date: "March 15, 2026", readTime: "5 min read", featured: "true" },
  { id: "2", title: "How to Maximize Battery Life in Your Energy System", excerpt: "Essential tips and best practices to ensure your battery storage system lasts for years to come.", category: "Tips & Guides", date: "March 12, 2026", readTime: "4 min read", featured: "false" },
  { id: "3", title: "Understanding Solar Integration with Battery Storage", excerpt: "A comprehensive guide to combining solar panels with battery storage for maximum efficiency.", category: "Technology", date: "March 10, 2026", readTime: "7 min read", featured: "false" },
  { id: "4", title: "Commercial Energy Storage: ROI Analysis", excerpt: "Detailed breakdown of return on investment for businesses implementing energy storage solutions.", category: "Case Studies", date: "March 8, 2026", readTime: "6 min read", featured: "false" },
  { id: "5", title: "Power Backup Solutions for Load Shedding", excerpt: "How energy storage systems provide reliable backup during frequent power outages in Pakistan.", category: "Tips & Guides", date: "March 5, 2026", readTime: "3 min read", featured: "false" },
  { id: "6", title: "Latest Innovations in Lithium Battery Technology", excerpt: "Discover the cutting-edge advancements making lithium batteries safer and more efficient.", category: "Technology", date: "March 1, 2026", readTime: "8 min read", featured: "false" },
];

export function parseSiteContentCollection<T>(value: string | undefined, fallback: T[]): T[] {
  if (!value) return fallback;
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed as T[];
    console.error("Website content collection must be a JSON array.");
  } catch (error) {
    console.error("Failed to parse website content collection:", error);
  }
  return fallback;
}

export const defaultSiteContent: Record<string, SiteContentValues> = {
  home: {
    heroEyebrow: "Advanced Energy Storage Solutions",
    heroTitle: "Power Your Future with Clean Energy",
    heroDescription:
      "Discover cutting-edge battery storage systems designed for residential, commercial, and industrial applications. Maximize your energy independence with Power2Go.",
    heroCta: "Explore Products",
    solutionsTitle: "Energy Storage Solutions",
    solutionsDescription:
      "Choose from our comprehensive range of battery storage systems designed to meet your specific energy needs",
    productsTitle: "Our Products",
    productsDescription: "Explore our complete range of energy storage systems",
    featuresTitle: "Why Choose Power2Go",
    featuresDescription:
      "Industry-leading technology and innovation for reliable energy storage",
    category1Title: "Residential",
    category1Description: "Complete home energy storage systems for energy independence",
    category2Title: "Commercial",
    category2Description: "Scalable energy storage for businesses and offices",
    category3Title: "Industrial",
    category3Description: "High-capacity solutions for industrial operations",
    category4Title: "Portable",
    category4Description: "Flexible battery modules for custom configurations",
    feature1Title: "High Performance",
    feature1Description: "Advanced lithium-ion technology delivering superior energy density and efficiency",
    feature2Title: "Safety First",
    feature2Description: "Multiple protection systems including BMS, thermal management, and fire prevention",
    feature3Title: "Eco-Friendly",
    feature3Description: "Sustainable energy solutions reducing carbon footprint and energy costs",
    feature4Title: "Smart Monitoring",
    feature4Description: "Real-time monitoring and control through mobile app and web interface",
    feature5Title: "Certified Quality",
    feature5Description: "International certifications including CE, UL, and IEC standards",
    feature6Title: "Scalable Solutions",
    feature6Description: "Modular design allows easy expansion as your energy needs grow",
    viewAllProductsLabel: "View All Products",
    viewAllProductsPath: "/products",
  },
  products: {
    title: "Energy Storage Products",
    description:
      "Explore our complete range of BESS battery storage solutions designed for every application",
  },
  about: {
    title: "About",
    description:
      "Leading the future of energy storage with innovative, reliable, and sustainable solutions.",
    missionTitle: "Our Mission",
    mission:
      "To empower individuals and businesses with cutting-edge energy storage solutions that enable energy independence, reduce costs, and contribute to a sustainable future for generations to come.",
    visionTitle: "Our Vision",
    vision:
      "To be the global leader in energy storage technology, creating a world where clean, reliable, and affordable energy is accessible to all, driving the transition to renewable energy worldwide.",
  },
  contact: {
    title: "Contact Us",
    description: "Get in touch with our team for product information and support.",
    addressKarachi: "1D-27 Sector 30, Korangi Karachi, Pakistan",
    addressLahore: "10 Ali Block Garden Town Lahore",
    phoneKarachi: "111-P2G-247",
    phoneLahore: "(042) 3591 1165-69",
    emailGeneral: "info@power2go.energy",
    emailSales: "sales@power2go.energy",
    emailSupport: "support@power2go.energy",
    hoursWeekdays: "Monday - Friday: 9 AM - 6 PM",
    hoursSaturday: "Saturday: 10 AM - 4 PM",
    hoursSunday: "Sunday: Closed",
  },
  global: {
    footerDescription:
      "Leading manufacturer of advanced energy storage solutions for residential, commercial, and industrial applications.",
    footerProductsTitle: "Products",
    footerSupportTitle: "Support",
    footerContactTitle: "Contact Us",
    footerAddress: "1D-27 Sector 30, Korangi Karachi, Pakistan",
    footerPhoneKarachi: "Karachi: 111-P2G-247",
    footerPhoneLahore: "Lahore: (042) 3591 1165-69",
    footerEmail: "info@power2go.energy",
    copyrightText: "All rights reserved.",
    privacyLinkLabel: "Privacy Policy",
    termsLinkLabel: "Terms of Service",
    cookieLinkLabel: "Cookie Policy",
  },
  navigation: {
    homeLabel: "Home",
    homePath: "/",
    aboutLabel: "About Us",
    aboutPath: "/about",
    solutionsLabel: "Solutions",
    solutionsPath: "/solutions",
    productsLabel: "Products",
    productsPath: "/products",
    servicesLabel: "Services",
    servicesPath: "/services",
    blogLabel: "Blog",
    blogPath: "/blog",
    contactLabel: "Contact Us",
    contactPath: "/contact",
    searchLabel: "Search",
    searchPlaceholder: "Search products, BESS, or support...",
    accountLabel: "Account",
    menuLabel: "Menu",
    productsFooterPath: "/residential-systems",
    residentialLabel: "Residential Systems",
    commercialPath: "/commercial-solutions",
    commercialLabel: "Commercial Solutions",
    portablePath: "/portable-solutions",
    portableLabel: "Portable Solutions",
    industrialPath: "/industrial-solutions",
    industrialLabel: "Industrial Solutions",
    documentationPath: "/documentation",
    documentationLabel: "Documentation",
    installationPath: "/installation-guidance",
    installationLabel: "Installation Guidance",
    faqsPath: "/faqs",
    faqsLabel: "FAQs",
    warrantyPath: "/warranty",
    warrantyLabel: "Warranty",
    supportPath: "/support",
    supportLabel: "Contact Support",
    privacyPath: "/privacy",
    termsPath: "/terms",
    cookiePath: "/privacy",
  },
  product_ui: {
    filtersTitle: "Filters",
    categoryTitle: "Category",
    allProductsLabel: "All Products",
    residentialLabel: "Residential",
    commercialLabel: "Commercial",
    portableLabel: "Portable",
    capacityTitle: "Capacity",
    allCapacitiesLabel: "All Capacities",
    capacitySmallLabel: "Under 5 kWh",
    capacityMediumLabel: "5-10 kWh",
    capacityLargeLabel: "10-20 kWh",
    capacityXLargeLabel: "Over 20 kWh",
    sortByTitle: "Sort By",
    featuredLabel: "Featured",
    capacitySortLabel: "Capacity",
    loadingLabel: "Loading products...",
    showingPrefix: "Showing",
    productSingular: "product",
    productPlural: "products",
    noProductsLabel: "No products found matching your filters.",
    adjustFiltersLabel: "Try adjusting your search or filter criteria.",
    productCapacityLabel: "Capacity",
    productPowerLabel: "Power",
    productWarrantyLabel: "Warranty",
    contactLabel: "Get in touch",
    searchPlaceholder: "Search products...",
    showFiltersLabel: "Show Filters",
    hideFiltersLabel: "Hide Filters",
    closeLabel: "Close",
  },
  social_links: {
    linkedin: "https://linkedin.com/company/power2go",
    youtube: "https://youtube.com/@power2go",
    facebook: "https://facebook.com/power2go",
    instagram: "https://instagram.com/power2go",
    twitter: "https://twitter.com/power2go",
  },
  page_solutions: {
    title: "Energy Solutions for Every Need",
    description: "From homes to industrial facilities, we provide cutting-edge BESS energy storage solutions tailored to your requirements.",
    solutionsTitle: "Our Solutions",
    solutionsDescription: "Comprehensive energy storage solutions designed for residential, commercial, and industrial applications.",
    benefitsTitle: "Why Choose Power2Go",
    benefitsDescription: "Experience the benefits of modern energy storage technology.",
    ctaTitle: "Ready to Get Started?",
    ctaDescription: "Explore our product range or contact our team to find the perfect energy solution for your needs.",
    heroImage: "",
  },
  page_services: {
    title: "Our Services",
    description: "Comprehensive support for your energy storage journey from consultation to maintenance",
    warrantyTitle: "Warranty & Protection",
    warrantyDescription: "All our products come with comprehensive warranty coverage",
    ctaTitle: "Need Help Choosing a Service?",
    ctaDescription: "Our experts are ready to assist you with any questions about our services",
    heroImage: "",
  },
  page_blog: {
    title: "Power2Go Blog",
    description: "Insights, updates, and guides on energy storage technology",
    newsletterTitle: "Subscribe to Our Newsletter",
    newsletterDescription: "Get the latest articles and energy storage insights delivered to your inbox",
    heroImage: "",
    blogPosts: JSON.stringify(defaultBlogPosts),
    allCategoryLabel: "All",
    searchPlaceholder: "Search articles...",
    featuredLabel: "Featured",
    readArticleLabel: "Read Article",
    readMoreLabel: "Read More",
    noResultsLabel: "No articles found matching your criteria.",
    emailPlaceholder: "Enter your email",
    emailLabel: "Email for newsletter",
    subscribeLabel: "Subscribe",
  },
  page_support: {
    title: "Support Center",
    description: "We're here to help with installation, troubleshooting, and everything in between.",
    channelsTitle: "Get in Touch",
    channelsDescription: "Choose your preferred way to reach our support team.",
    resourcesTitle: "Resources & Downloads",
    resourcesDescription: "Access manuals, videos, and technical documentation.",
    faqTitle: "Frequently Asked Questions",
    faqDescription: "Quick answers to common questions about our products and services.",
    ctaTitle: "Still Need Help?",
    ctaDescription: "Our support team is ready to assist you with any questions or concerns.",
    heroImage: "",
    searchPlaceholder: "Search for help articles, guides, and FAQs...",
    contactButtonLabel: "Contact Support",
    scheduleCallLabel: "Schedule a Call",
    supportChannels: JSON.stringify(defaultSupportChannels),
    supportResources: JSON.stringify(defaultSupportResources),
    supportFaqs: JSON.stringify(defaultSupportFaqs),
  },
  page_documentation: {
    title: "Documentation",
    description: "Everything you need to know about Power2Go energy storage systems",
    quickLinksTitle: "Quick Links",
    helpTitle: "Need Additional Help?",
    helpDescription: "Our support team is ready to assist you with any questions about our products and documentation.",
    heroImage: "",
  },
  page_installation: {
    title: "Installation Guidance",
    description: "Professional installation guidelines for Power2Go energy storage systems",
    warningTitle: "Professional Installation Required",
    warningDescription: "Power2Go energy storage systems must be installed by certified professionals. Improper installation may void warranty and create safety hazards. This guide is for reference only.",
    safetyTitle: "Safety Requirements",
    processTitle: "Installation Process",
    videoTitle: "Watch Installation Videos",
    videoDescription: "Access our comprehensive video library with step-by-step installation tutorials for all Power2Go systems.",
    supportTitle: "Need Installation Support?",
    supportDescription: "Our certified installation partners are available to help with your Power2Go system installation.",
    heroImage: "",
  },
  page_faqs: {
    title: "FAQS",
    description: "Find answers to commonly asked questions about Power2Go energy storage systems",
    ctaTitle: "Still Have Questions?",
    ctaDescription: "Our support team is here to help you with any questions about Power2Go products and services.",
    heroImage: "",
    faqItems: JSON.stringify(defaultFaqItems),
    searchPlaceholder: "Search frequently asked questions...",
    allQuestionsLabel: "All Questions",
    generalLabel: "General",
    technicalLabel: "Technical",
    installationLabel: "Installation",
    warrantyLabel: "Warranty",
    pricingLabel: "Pricing",
    noResultsLabel: "No questions found.",
    contactSupportLabel: "Contact Support",
    requestCallbackLabel: "Request a Call Back",
  },
  page_residential: {
    title: "Residential Energy Storage Systems",
    description: "Power your home with reliable, efficient battery storage solutions designed for residential applications",
    heroImage: "",
  },
  page_commercial: {
    title: "Commercial Energy Storage Solutions",
    description: "Scalable, high-efficiency battery storage systems designed for commercial and industrial applications",
    heroImage: "",
  },
  page_portable: {
    title: "Portable Power Solutions",
    description: "Compact, portable battery storage for on-the-go power and outdoor adventures",
    heroImage: "",
  },
  page_industrial: {
    title: "Industrial Solutions",
    description: "Ultra-high capacity energy storage systems for industrial facilities, data centers, and grid-scale applications",
    heroImage: "",
  },
  page_warranty: {
    title: "Warranty",
    description: "Comprehensive warranty coverage for peace of mind and long-term protection",
    plansTitle: "Warranty Coverage Plans",
    plansDescription: "Industry-leading warranty protection for all Power2Go energy storage systems",
    warrantyPlans: JSON.stringify(defaultWarrantyPlans),
  },
  page_privacy: {
    title: "Privacy Policy",
    description: "How we protect and manage your personal information",
    heroImage: "",
  },
  page_terms: {
    title: "Terms of Service",
    description: "Governing rules and warranty terms of use",
    heroImage: "",
  },
};

export const siteContentSections: SiteContentSection[] = [
  {
    slug: "home",
    title: "Homepage",
    fields: [
      { key: "heroEyebrow", label: "Hero badge" },
      { key: "heroTitle", label: "Hero heading", multiline: true },
      { key: "heroDescription", label: "Hero description", multiline: true },
      { key: "heroCta", label: "Hero button text" },
      { key: "solutionsTitle", label: "Solutions section heading" },
      { key: "solutionsDescription", label: "Solutions section description", multiline: true },
      { key: "productsTitle", label: "Products section heading" },
      { key: "productsDescription", label: "Products section description", multiline: true },
      { key: "featuresTitle", label: "Features section heading" },
      { key: "featuresDescription", label: "Features section description", multiline: true },
      ...Array.from({ length: 4 }, (_, index) => [
        { key: `category${index + 1}Title`, label: `Category ${index + 1} heading` },
        { key: `category${index + 1}Description`, label: `Category ${index + 1} description`, multiline: true },
      ]).flat(),
      ...Array.from({ length: 6 }, (_, index) => [
        { key: `feature${index + 1}Title`, label: `Feature ${index + 1} heading` },
        { key: `feature${index + 1}Description`, label: `Feature ${index + 1} description`, multiline: true },
      ]).flat(),
      { key: "viewAllProductsLabel", label: "View products button label" },
      { key: "viewAllProductsPath", label: "View products button route", type: "route" },
    ],
  },
  {
    slug: "products",
    title: "Products Page",
    fields: [
      { key: "title", label: "Page heading", multiline: true },
      { key: "description", label: "Page description", multiline: true },
    ],
  },
  {
    slug: "about",
    title: "About Page",
    fields: [
      { key: "title", label: "Page heading" },
      { key: "description", label: "Page introduction", multiline: true },
      { key: "missionTitle", label: "Mission heading" },
      { key: "mission", label: "Mission statement", multiline: true },
      { key: "visionTitle", label: "Vision heading" },
      { key: "vision", label: "Vision statement", multiline: true },
    ],
  },
  {
    slug: "contact",
    title: "Contact Information",
    fields: [
      { key: "title", label: "Page heading" },
      { key: "description", label: "Page introduction", multiline: true },
      { key: "addressKarachi", label: "Karachi address", multiline: true },
      { key: "addressLahore", label: "Lahore address", multiline: true },
      { key: "phoneKarachi", label: "Karachi phone" },
      { key: "phoneLahore", label: "Lahore phone" },
      { key: "emailGeneral", label: "General email" },
      { key: "emailSales", label: "Sales email" },
      { key: "emailSupport", label: "Support email" },
      { key: "hoursWeekdays", label: "Weekday hours" },
      { key: "hoursSaturday", label: "Saturday hours" },
      { key: "hoursSunday", label: "Sunday hours" },
    ],
  },
  {
    slug: "global",
    title: "Footer Information",
    fields: [
      { key: "footerDescription", label: "Company introduction", multiline: true },
      { key: "footerProductsTitle", label: "Products column heading" },
      { key: "footerSupportTitle", label: "Support column heading" },
      { key: "footerContactTitle", label: "Contact column heading" },
      { key: "footerAddress", label: "Footer address", multiline: true },
      { key: "footerPhoneKarachi", label: "Karachi phone" },
      { key: "footerPhoneLahore", label: "Lahore phone" },
      { key: "footerEmail", label: "Contact email" },
      { key: "copyrightText", label: "Copyright suffix" },
      { key: "privacyLinkLabel", label: "Privacy link label" },
      { key: "termsLinkLabel", label: "Terms link label" },
      { key: "cookieLinkLabel", label: "Cookie link label" },
    ],
  },
  {
    slug: "navigation",
    title: "Navigation & Page Links",
    fields: [
      { key: "homeLabel", label: "Home link label" },
      { key: "homePath", label: "Home link route", type: "route" },
      { key: "aboutLabel", label: "About link label" },
      { key: "aboutPath", label: "About link route", type: "route" },
      { key: "solutionsLabel", label: "Solutions link label" },
      { key: "solutionsPath", label: "Solutions link route", type: "route" },
      { key: "productsLabel", label: "Products link label" },
      { key: "productsPath", label: "Products link route", type: "route" },
      { key: "servicesLabel", label: "Services link label" },
      { key: "servicesPath", label: "Services link route", type: "route" },
      { key: "blogLabel", label: "Blog link label" },
      { key: "blogPath", label: "Blog link route", type: "route" },
      { key: "contactLabel", label: "Contact link label" },
      { key: "contactPath", label: "Contact link route", type: "route" },
      { key: "searchLabel", label: "Search button label" },
      { key: "searchPlaceholder", label: "Search input placeholder" },
      { key: "accountLabel", label: "Account link label" },
      { key: "menuLabel", label: "Mobile menu heading" },
      { key: "residentialLabel", label: "Residential footer label" },
      { key: "productsFooterPath", label: "Residential footer route", type: "route" },
      { key: "commercialLabel", label: "Commercial footer label" },
      { key: "commercialPath", label: "Commercial footer route", type: "route" },
      { key: "portableLabel", label: "Portable footer label" },
      { key: "portablePath", label: "Portable footer route", type: "route" },
      { key: "industrialLabel", label: "Industrial footer label" },
      { key: "industrialPath", label: "Industrial footer route", type: "route" },
      { key: "documentationLabel", label: "Documentation footer label" },
      { key: "documentationPath", label: "Documentation footer route", type: "route" },
      { key: "installationLabel", label: "Installation footer label" },
      { key: "installationPath", label: "Installation footer route", type: "route" },
      { key: "faqsLabel", label: "FAQs footer label" },
      { key: "faqsPath", label: "FAQs footer route", type: "route" },
      { key: "warrantyLabel", label: "Warranty footer label" },
      { key: "warrantyPath", label: "Warranty footer route", type: "route" },
      { key: "supportLabel", label: "Contact support footer label" },
      { key: "supportPath", label: "Contact support footer route", type: "route" },
      { key: "privacyPath", label: "Privacy policy footer route", type: "route" },
      { key: "termsPath", label: "Terms footer route", type: "route" },
      { key: "cookiePath", label: "Cookie policy footer route", type: "route" },
    ],
  },
  {
    slug: "product_ui",
    title: "Product Browse Labels",
    fields: [
      { key: "filtersTitle", label: "Filters heading" },
      { key: "categoryTitle", label: "Category filter heading" },
      { key: "allProductsLabel", label: "All products option" },
      { key: "residentialLabel", label: "Residential option" },
      { key: "commercialLabel", label: "Commercial option" },
      { key: "portableLabel", label: "Portable option" },
      { key: "capacityTitle", label: "Capacity filter heading" },
      { key: "allCapacitiesLabel", label: "All capacities option" },
      { key: "capacitySmallLabel", label: "Small capacity option" },
      { key: "capacityMediumLabel", label: "Medium capacity option" },
      { key: "capacityLargeLabel", label: "Large capacity option" },
      { key: "capacityXLargeLabel", label: "Extra large capacity option" },
      { key: "sortByTitle", label: "Sort heading" },
      { key: "featuredLabel", label: "Featured sort option" },
      { key: "capacitySortLabel", label: "Capacity sort option" },
      { key: "loadingLabel", label: "Loading status" },
      { key: "showingPrefix", label: "Product count prefix" },
      { key: "productSingular", label: "Singular product label" },
      { key: "productPlural", label: "Plural products label" },
      { key: "noProductsLabel", label: "Empty results heading" },
      { key: "adjustFiltersLabel", label: "Empty results help text" },
      { key: "productCapacityLabel", label: "Product capacity label" },
      { key: "productPowerLabel", label: "Product power label" },
      { key: "productWarrantyLabel", label: "Product warranty label" },
      { key: "contactLabel", label: "Product contact button label" },
      { key: "searchPlaceholder", label: "Product search placeholder" },
      { key: "showFiltersLabel", label: "Show filters button" },
      { key: "hideFiltersLabel", label: "Hide filters button" },
      { key: "closeLabel", label: "Close button" },
    ],
  },
  {
    slug: "social_links",
    title: "Social Media Links",
    fields: [
      { key: "linkedin", label: "LinkedIn profile URL", type: "url" },
      { key: "youtube", label: "YouTube channel URL", type: "url" },
      { key: "facebook", label: "Facebook page URL", type: "url" },
      { key: "instagram", label: "Instagram profile URL", type: "url" },
      { key: "twitter", label: "X / Twitter profile URL", type: "url" },
    ],
  },
  {
    slug: "page_solutions",
    title: "Solutions Page",
    fields: [
      { key: "title", label: "Page heading" },
      { key: "description", label: "Page introduction", multiline: true },
      { key: "heroImage", label: "Hero image HTTPS URL", type: "url" },
      { key: "solutionsTitle", label: "Solutions heading" },
      { key: "solutionsDescription", label: "Solutions introduction", multiline: true },
      { key: "benefitsTitle", label: "Benefits heading" },
      { key: "benefitsDescription", label: "Benefits introduction", multiline: true },
      { key: "ctaTitle", label: "Closing section heading" },
      { key: "ctaDescription", label: "Closing section text", multiline: true },
    ],
  },
  {
    slug: "page_services",
    title: "Services Page",
    fields: [
      { key: "title", label: "Page heading" },
      { key: "description", label: "Page introduction", multiline: true },
      { key: "heroImage", label: "Hero image HTTPS URL", type: "url" },
      { key: "warrantyTitle", label: "Warranty section heading" },
      { key: "warrantyDescription", label: "Warranty section text", multiline: true },
      { key: "ctaTitle", label: "Closing section heading" },
      { key: "ctaDescription", label: "Closing section text", multiline: true },
    ],
  },
  {
    slug: "page_blog",
    title: "Blog Page",
    fields: [
      { key: "title", label: "Page heading" },
      { key: "description", label: "Page introduction", multiline: true },
      { key: "heroImage", label: "Hero image HTTPS URL", type: "url" },
      { key: "newsletterTitle", label: "Newsletter heading" },
      { key: "newsletterDescription", label: "Newsletter text", multiline: true },
      { key: "allCategoryLabel", label: "All categories option" },
      { key: "searchPlaceholder", label: "Article search placeholder" },
      { key: "featuredLabel", label: "Featured badge" },
      { key: "readArticleLabel", label: "Featured article button" },
      { key: "readMoreLabel", label: "Article link label" },
      { key: "noResultsLabel", label: "No articles message" },
      { key: "emailPlaceholder", label: "Newsletter email placeholder" },
      { key: "emailLabel", label: "Newsletter email accessible label" },
      { key: "subscribeLabel", label: "Newsletter button label" },
      {
        key: "blogPosts",
        label: "Blog articles",
        collection: {
          itemLabel: "Article",
          fields: [
            { key: "title", label: "Title" },
            { key: "excerpt", label: "Summary", multiline: true },
            { key: "category", label: "Category" },
            { key: "date", label: "Published date" },
            { key: "readTime", label: "Reading time" },
            { key: "featured", label: "Featured article", options: [{ value: "false", label: "No" }, { value: "true", label: "Yes" }] },
          ],
        },
      },
    ],
  },
  {
    slug: "page_support",
    title: "Support Page",
    fields: [
      { key: "title", label: "Page heading" },
      { key: "description", label: "Page introduction", multiline: true },
      { key: "heroImage", label: "Hero image HTTPS URL", type: "url" },
      { key: "channelsTitle", label: "Support channels heading" },
      { key: "channelsDescription", label: "Support channels text", multiline: true },
      { key: "resourcesTitle", label: "Resources heading" },
      { key: "resourcesDescription", label: "Resources text", multiline: true },
      { key: "faqTitle", label: "FAQ section heading" },
      { key: "faqDescription", label: "FAQ section text", multiline: true },
      { key: "ctaTitle", label: "Closing section heading" },
      { key: "ctaDescription", label: "Closing section text", multiline: true },
      { key: "searchPlaceholder", label: "Support search placeholder" },
      { key: "contactButtonLabel", label: "Contact button label" },
      { key: "scheduleCallLabel", label: "Schedule call button label" },
      {
        key: "supportChannels",
        label: "Support contact cards",
        collection: {
          itemLabel: "Support channel",
          fields: [
            {
              key: "kind",
              label: "Icon type",
              options: [
                { value: "phone", label: "Phone" },
                { value: "email", label: "Email" },
                { value: "chat", label: "Chat" },
              ],
            },
            { key: "title", label: "Title" },
            { key: "description", label: "Description" },
            { key: "detail", label: "Contact detail" },
            { key: "availability", label: "Availability" },
          ],
        },
      },
      {
        key: "supportResources",
        label: "Support resource cards",
        collection: {
          itemLabel: "Resource",
          fields: [
            {
              key: "kind",
              label: "Icon type",
              options: [
                { value: "manual", label: "Manual" },
                { value: "video", label: "Video" },
                { value: "specs", label: "Specifications" },
                { value: "download", label: "Download" },
              ],
            },
            { key: "title", label: "Title" },
            { key: "description", label: "Description", multiline: true },
            { key: "action", label: "Button label" },
          ],
        },
      },
      {
        key: "supportFaqs",
        label: "Support FAQs",
        collection: {
          itemLabel: "FAQ",
          fields: [
            { key: "question", label: "Question" },
            { key: "answer", label: "Answer", multiline: true },
          ],
        },
      },
    ],
  },
  {
    slug: "page_documentation",
    title: "Documentation Page",
    fields: [
      { key: "title", label: "Page heading" },
      { key: "description", label: "Page introduction", multiline: true },
      { key: "heroImage", label: "Hero image HTTPS URL", type: "url" },
      { key: "quickLinksTitle", label: "Quick links heading" },
      { key: "helpTitle", label: "Help section heading" },
      { key: "helpDescription", label: "Help section text", multiline: true },
    ],
  },
  {
    slug: "page_installation",
    title: "Installation Guidance Page",
    fields: [
      { key: "title", label: "Page heading" },
      { key: "description", label: "Page introduction", multiline: true },
      { key: "heroImage", label: "Hero image HTTPS URL", type: "url" },
      { key: "warningTitle", label: "Safety warning heading" },
      { key: "warningDescription", label: "Safety warning text", multiline: true },
      { key: "safetyTitle", label: "Safety section heading" },
      { key: "processTitle", label: "Installation process heading" },
      { key: "videoTitle", label: "Video section heading" },
      { key: "videoDescription", label: "Video section text", multiline: true },
      { key: "supportTitle", label: "Support section heading" },
      { key: "supportDescription", label: "Support section text", multiline: true },
    ],
  },
  {
    slug: "page_faqs",
    title: "FAQs Page",
    fields: [
      { key: "title", label: "Page heading" },
      { key: "description", label: "Page introduction", multiline: true },
      { key: "heroImage", label: "Hero image HTTPS URL", type: "url" },
      { key: "ctaTitle", label: "Closing section heading" },
      { key: "ctaDescription", label: "Closing section text", multiline: true },
      { key: "searchPlaceholder", label: "FAQ search placeholder" },
      { key: "allQuestionsLabel", label: "All questions category label" },
      { key: "generalLabel", label: "General category label" },
      { key: "technicalLabel", label: "Technical category label" },
      { key: "installationLabel", label: "Installation category label" },
      { key: "warrantyLabel", label: "Warranty category label" },
      { key: "pricingLabel", label: "Pricing category label" },
      { key: "noResultsLabel", label: "No results message" },
      { key: "contactSupportLabel", label: "Contact support button" },
      { key: "requestCallbackLabel", label: "Request callback button" },
      {
        key: "faqItems",
        label: "Frequently asked questions",
        collection: {
          itemLabel: "Question",
          fields: [
            {
              key: "category",
              label: "Category",
              options: [
                { value: "general", label: "General" },
                { value: "technical", label: "Technical" },
                { value: "installation", label: "Installation" },
                { value: "warranty", label: "Warranty" },
                { value: "pricing", label: "Pricing" },
              ],
            },
            { key: "question", label: "Question" },
            { key: "answer", label: "Answer", multiline: true },
          ],
        },
      },
    ],
  },
  ...[
    ["page_residential", "Residential Systems Page"],
    ["page_commercial", "Commercial Solutions Page"],
    ["page_portable", "Portable Solutions Page"],
    ["page_industrial", "Industrial Solutions Page"],
  ].map(([slug, title]) => ({
    slug,
    title,
    fields: [
      { key: "title", label: "Page heading" },
      { key: "description", label: "Page introduction", multiline: true },
      { key: "heroImage", label: "Hero image HTTPS URL", type: "url" as const },
    ],
  })),
  {
    slug: "page_warranty",
    title: "Warranty Page",
    fields: [
      { key: "title", label: "Page heading" },
      { key: "description", label: "Page introduction", multiline: true },
      { key: "plansTitle", label: "Warranty plans heading" },
      { key: "plansDescription", label: "Warranty plans description", multiline: true },
      {
        key: "warrantyPlans",
        label: "Warranty coverage plans",
        collection: {
          itemLabel: "Warranty plan",
          fields: [
            { key: "name", label: "Plan name" },
            { key: "duration", label: "Coverage duration" },
            {
              key: "color",
              label: "Badge color",
              options: [
                { value: "blue", label: "Blue" },
                { value: "cyan", label: "Cyan" },
                { value: "purple", label: "Purple" },
              ],
            },
            { key: "systems", label: "Applicable systems (one per line)", multiline: true },
            { key: "features", label: "Coverage features (one per line)", multiline: true },
          ],
        },
      },
    ],
  },
  {
    slug: "page_privacy",
    title: "Privacy Policy Page",
    fields: [
      { key: "title", label: "Page heading" },
      { key: "description", label: "Page introduction", multiline: true },
      { key: "heroImage", label: "Hero image HTTPS URL", type: "url" },
    ],
  },
  {
    slug: "page_terms",
    title: "Terms of Service Page",
    fields: [
      { key: "title", label: "Page heading" },
      { key: "description", label: "Page introduction", multiline: true },
      { key: "heroImage", label: "Hero image HTTPS URL", type: "url" },
    ],
  },
];
