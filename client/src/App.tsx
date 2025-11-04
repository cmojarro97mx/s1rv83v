import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ProtectedRoute } from "@/components/protected-route";

import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Surveys from "@/pages/surveys";
import SurveyBuilder from "@/pages/survey-builder";
import SurveyResults from "@/pages/survey-results";
import PublicSurvey from "@/pages/public-survey";
import Contacts from "@/pages/contacts";
import Analytics from "@/pages/analytics";
import PublicResults from "@/pages/public-results";
import NotFound from "@/pages/not-found";

function PublicRouter() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/s/:publicUrl" component={PublicSurvey} />
      <Route path="/results" component={PublicResults} />
      <Route path="/">
        <Redirect to="/login" />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function AuthenticatedRouter() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between p-2 border-b bg-card sticky top-0 z-50">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto">
            <Switch>
              <Route path="/dashboard" component={Dashboard} />
              <Route path="/surveys" component={Surveys} />
              <Route path="/surveys/new" component={SurveyBuilder} />
              <Route path="/surveys/:id/edit" component={SurveyBuilder} />
              <Route path="/surveys/:id" component={SurveyResults} />
              <Route path="/analytics" component={Analytics} />
              <Route path="/contacts" component={Contacts} />
              <Route path="/">
                <Redirect to="/dashboard" />
              </Route>
              <Route component={NotFound} />
            </Switch>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AppRouter() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/s/:publicUrl" component={PublicSurvey} />
      <Route path="/results" component={PublicResults} />
      <Route path="/login" component={Login} />
      <Route>
        {user ? (
          <ProtectedRoute>
            <AuthenticatedRouter />
          </ProtectedRoute>
        ) : (
          <PublicRouter />
        )}
      </Route>
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <AppRouter />
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
