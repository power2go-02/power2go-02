import { Battery, Home, Building2, Factory } from "lucide-react";
import { Card } from "./ui/card";
import { motion } from "motion/react";
import { useSiteContent } from "../context/SiteContentContext";

const categories = [
  {
    icon: Home,
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: Building2,
    color: "bg-green-100 text-green-600",
  },
  {
    icon: Factory,
    color: "bg-purple-100 text-purple-600",
  },
  {
    icon: Battery,
    color: "bg-orange-100 text-orange-600",
  },
];

export function ProductCategories() {
  const content = useSiteContent("home");

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            {content.solutionsTitle}
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {content.solutionsDescription}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category, index) => {
            const Icon = category.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card
                  className="p-6 hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-blue-200 h-full"
                >
                  <motion.div
                    className={`w-14 h-14 rounded-xl ${category.color} flex items-center justify-center mb-2`}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Icon className="h-7 w-7" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-gray-900 mb-1">
                    {content[`category${index + 1}Title`]}
                  </h3>
                  <p className="text-gray-600">
                    {content[`category${index + 1}Description`]}
                  </p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}