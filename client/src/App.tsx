import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import LandingPage from "@/pages/LandingPage";
import ConsentPage from "@/pages/ConsentPage";
import SupplierProfilePage from "@/pages/SupplierProfilePage";
import BusinessDocumentsPage from "@/pages/BusinessDocumentsPage";
import ThankYouPage from "@/pages/ThankYouPage";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/consent/:id?" component={ConsentPage} />
      <Route path="/profile/:consentId" component={SupplierProfilePage} />
      <Route path="/documents/:profileId" component={BusinessDocumentsPage} />
      <Route path="/thank-you/:profileId" component={ThankYouPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
