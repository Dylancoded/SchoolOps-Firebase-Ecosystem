import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Portal from "./pages/Portal";

function PortalNotReady() {
  return (
    <main className="min-h-screen grid place-items-center bg-[var(--paper)] px-6">
      <section className="max-w-lg rounded-xl border border-[var(--line)] bg-white p-8 text-center shadow-sm">
        <p className="eyebrow text-[var(--maroon)]">Imperial Portal</p>
        <h1 className="font-display mt-4 text-3xl">Portal access is being prepared.</h1>
        <p className="mt-4 text-sm leading-6 text-[var(--ink-soft)]">
          Secure sign-in and school data access are being set up. Please check back soon.
        </p>
        <a href="/" className="button-primary mt-6 inline-flex">Return to the public site</a>
      </section>
    </main>
  );
}

function PortalRoute() {
  return import.meta.env.DEV ? <Portal /> : <PortalNotReady />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/portal" component={PortalRoute} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
