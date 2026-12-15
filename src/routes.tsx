import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./admin/AdminLayout";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Solutions from "./pages/Solutions";
import About from "./pages/About";
import Support from "./pages/Support";
import Contact from "./pages/Contact";
import Profile from "./pages/auth/Profile";
import SignIn from "./pages/auth/SignIn";
import SignUp from "./pages/auth/SignUp";
import ForgotPassword from "./pages/auth/ForgotPassword";
import UpdatePassword from "./pages/auth/UpdatePassword";
import Services from "./pages/Services";
import Blog from "./pages/Blog";
import Documentation from "./pages/Documentation";
import InstallationGuidance from "./pages/InstallationGuidance";
import FAQS from "./pages/FAQS";
import Warranty from "./pages/warranty/Warranty";
import WarrantyCard from "./pages/warranty/WarrantyCard";
import WarrantyRegistration from "./pages/warranty/WarrantyRegistration";
import WarrantyCheck from "./pages/warranty/WarrantyCheck";
import Claims from "./pages/warranty/Claims";
import ResidentialSystems from "./pages/ResidentialSystems";
import CommercialSolutions from "./pages/CommercialSolutions";
import PortableSolutions from "./pages/PortableSolutions";
import IndustrialSolutions from "./pages/IndustrialSolutions";
import NotFound from "./pages/NotFound";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import AdminDashboard from "./admin/AdminDashboard";
import AdminProducts from "./admin/AdminProducts";
import AdminContent from "./admin/AdminContent";
import AdminImages from "./admin/AdminImages";
import AdminWarranties from "./admin/AdminWarranties";
import AdminMessages from "./admin/AdminMessages";
import AdminPages from "./admin/AdminPages";
import AdminLogin from "./admin/AdminLogin";

export const router = createBrowserRouter([
  {
    path: "/admin",
    children: [
      { path: "login", Component: AdminLogin },
      {
        Component: AdminLayout,
        children: [
          { path: "dashboard", Component: AdminDashboard },
          { path: "products", Component: AdminProducts },
          { path: "content", Component: AdminContent },
          { path: "pages", Component: AdminPages },
          { path: "images", Component: AdminImages },
          { path: "warranties", Component: AdminWarranties },
          { path: "messages", Component: AdminMessages },
          { index: true, Component: AdminDashboard },
        ],
      },
    ],
  },
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "products", Component: Products },
      { path: "products/:id", Component: ProductDetail },
      { path: "solutions", Component: Solutions },
      { path: "about", Component: About },
      { path: "services", Component: Services },
      { path: "blog", Component: Blog },
      { path: "support", Component: Support },
      { path: "contact", Component: Contact },
      { path: "signin", Component: SignIn },
      { path: "signup", Component: SignUp },
      { path: "forgot-password", Component: ForgotPassword },
      { path: "update-password", Component: UpdatePassword },
      { path: "documentation", Component: Documentation },
      { path: "installation-guidance", Component: InstallationGuidance },
      { path: "faqs", Component: FAQS },
      { path: "warranty", Component: Warranty },
      { path: "warranty-card", Component: WarrantyCard },
      { path: "warranty-registration", Component: WarrantyRegistration },
      { path: "warranty-check", Component: WarrantyCheck },
      { path: "claims", Component: Claims },
      { path: "residential-systems", Component: ResidentialSystems },
      { path: "commercial-solutions", Component: CommercialSolutions },
      { path: "portable-solutions", Component: PortableSolutions },
      { path: "industrial-solutions", Component: IndustrialSolutions },
      { path: "privacy", Component: Privacy },
      { path: "terms", Component: Terms },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "profile", Component: Profile },
        ],
      },
      { path: "*", Component: NotFound },
    ],
  },
]);
