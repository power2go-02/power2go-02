import { RouterProvider } from "react-router";
import { router } from "./routes.tsx";
import { AuthProvider } from "./context/AuthContext";
import { SiteContentProvider } from "./context/SiteContentContext";

export default function App() {
  return (
    <AuthProvider>
      <SiteContentProvider>
        <RouterProvider router={router} />
      </SiteContentProvider>
    </AuthProvider>
  );
}
