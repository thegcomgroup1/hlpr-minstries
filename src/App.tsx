import { lazy, Suspense, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ConsentBanner } from "@/components/ConsentBanner";
import { getConsent, subscribeConsent } from "@/lib/consent";
import { loadClarity } from "@/lib/clarity";
import Index from "./pages/Index.tsx";
import Privacy from "./pages/Privacy.tsx";
import Terms from "./pages/Terms.tsx";
import Blog from "./pages/Blog.tsx";
import BlogPost from "./pages/BlogPost.tsx";
import Preview from "./pages/Preview.tsx";
import PricingPage from "./pages/PricingPage.tsx";
import SeoDashboard from "./pages/admin/SeoDashboard.tsx";
import NotFound from "./pages/NotFound.tsx";

// The checkout loads its payment code only when someone opens it.
const Checkout = lazy(() => import("./pages/Checkout.tsx"));
const CheckoutSuccess = lazy(() => import("./pages/CheckoutSuccess.tsx"));

const queryClient = new QueryClient();

// The checkout stays free of popups, so the cookie notice waits for other pages.
const SiteConsentBanner = () => {
  const { pathname } = useLocation();
  return pathname.startsWith("/checkout") ? null : <ConsentBanner />;
};

const App = () => {
  useEffect(() => {
    if (getConsent() === "accepted") loadClarity();
    return subscribeConsent((s) => {
      if (s === "accepted") loadClarity();
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/checkout/success" element={<CheckoutSuccess />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/preview" element={<Preview />} />
            <Route path="/admin" element={<SeoDashboard />} />
            <Route path="/admin/seo" element={<SeoDashboard />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          <SiteConsentBanner />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
