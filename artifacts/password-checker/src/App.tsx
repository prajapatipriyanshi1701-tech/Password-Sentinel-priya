import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { PasswordChecker } from "@/components/PasswordChecker";
import { PasswordGate, useGate } from "@/components/PasswordGate";

const queryClient = new QueryClient();

function Home() {
  return (
    <div className="dark min-h-screen w-full flex items-center justify-center bg-background text-foreground p-4 md:p-8">
      <PasswordChecker />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { unlocked, unlock } = useGate();

  if (!unlocked) {
    return <PasswordGate onUnlock={unlock} />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
