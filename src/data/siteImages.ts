import logo from "figma:asset/77747af3103ef2d86e83f2259cd8a89b07a206af.png";
import hero from "figma:asset/27fbf51dd3bdeacfac524e1f7ee0368fab893f48.png";
import standardManual1 from "figma:asset/c236a88db86fd0962e803b04e6bfbb32b1942d77.png";
import standardManual2 from "figma:asset/1e3e48d65069b1ad89eb79f99ce2d82cc03c9d4a.png";
import lvManual1 from "figma:asset/ef9a37ce4a2ab71fa5910022f1461f9320b35170.png";
import lvManual2 from "figma:asset/25ac8532e4156b36b41f3233accc9771047ac9fe.png";
import lvManual3 from "figma:asset/a4b185e1b59179ad4f0d74156af40b1045e5946d.png";
import lvManual4 from "figma:asset/7c5f65aaa811b315b76bd87debe656252f325535.png";
import lvManual5 from "figma:asset/ca0876f0eb98c678b33a870b8c93d206a69ad29a.png";
import lvManual6 from "figma:asset/ea8c2b45842f4b3ccb4c8d841d2341fde9845fca.png";
import lvManual7 from "figma:asset/49e3a4c142da8f097016bbf0ad9bbf6000f4ff87.png";
import lvManual8 from "figma:asset/5ce62928270f6b924ef0c7b1c15ae250d518b76f.png";
import lvManual9 from "figma:asset/442918dbcf047913a44bbb285075e54684aec8b5.png";
import lvManual10 from "figma:asset/8ec62d28feac4b775ccb071c631a6c160fa56bb1.png";

export interface SiteImageSlot {
  id: string;
  label: string;
  description: string;
  fallback: string;
}

export const HIDDEN_SITE_IMAGE = "__hidden__";

export const siteImageSlots: SiteImageSlot[] = [
  {
    id: "brand.logo",
    label: "Website logo",
    description: "Header, footer, and account pages",
    fallback: logo,
  },
  {
    id: "home.hero",
    label: "Homepage hero",
    description: "Large background image at the top of the homepage",
    fallback: hero,
  },
  {
    id: "manual.standard.1",
    label: "Standard product manual — page 1",
    description: "Manual shown on product detail pages (standard catalog)",
    fallback: standardManual1,
  },
  {
    id: "manual.standard.2",
    label: "Standard product manual — page 2",
    description: "Manual shown on product detail pages (standard catalog)",
    fallback: standardManual2,
  },
  ...[
    lvManual1,
    lvManual2,
    lvManual3,
    lvManual4,
    lvManual5,
    lvManual6,
    lvManual7,
    lvManual8,
    lvManual9,
    lvManual10,
  ].map((fallback, index) => ({
    id: `manual.lv.${index + 1}`,
    label: `LV product manual — page ${index + 1}`,
    description: "Manual shown for the LV Energy Vault product",
    fallback,
  })),
];

export function getSiteImageFallback(id: string): string {
  return siteImageSlots.find((slot) => slot.id === id)?.fallback || "";
}
