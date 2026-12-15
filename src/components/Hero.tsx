import { ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import { Link } from "react-router";
import { motion } from "motion/react";
import heroImage from "figma:asset/27fbf51dd3bdeacfac524e1f7ee0368fab893f48.png";
import { useSiteContent, useSiteImage } from "../context/SiteContentContext";

export function Hero() {
  const content = useSiteContent("home");
  const image = useSiteImage("home.hero", heroImage);

  return (
    <section className="relative h-[600px] md:h-[700px] bg-gradient-to-br from-blue-50 to-cyan-50">
      <div className="absolute inset-0 overflow-hidden" role="img" aria-label="Power2Go energy storage solutions hero image">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/60 to-transparent" />
      </div>

      <div 
        className="relative w-full h-full flex items-center bg-cover bg-no-repeat"
        style={{ backgroundImage: image ? `url(${image})` : undefined, backgroundPosition: 'center 40%' }}
      >
        <div className="absolute inset-0 bg-black/30" />
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-2xl">
            <motion.div
              className="inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-full mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {content.heroEyebrow}
            </motion.div>
            <motion.h1
              className="font-bold mb-3 text-white text-[36px] md:text-[64px] leading-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {content.heroTitle}
            </motion.h1>
            <motion.p
              className="text-xl mb-8 leading-relaxed text-white"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              {content.heroDescription}
            </motion.p>
            <motion.div
              className="flex flex-col sm:flex-row gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              <Link to="/products">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8">{content.heroCta}<ArrowRight className="ml-2 h-5 w-5" /></Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}