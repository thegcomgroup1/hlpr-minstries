import { Routes, Route } from "react-router-dom";
import { StaticRouter } from "react-router-dom/server";
import { HelmetProvider } from "react-helmet-async";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Preview from "./pages/Preview";
import PricingPage from "./pages/PricingPage";
import NotFound from "./pages/NotFound";

export const SsrApp = ({ location, helmetContext }: { location: string; helmetContext: Record<string, unknown> }) => (
  <HelmetProvider context={helmetContext}>
    <StaticRouter location={location}>
      <Routes>
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/preview" element={<Preview />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </StaticRouter>
  </HelmetProvider>
);
