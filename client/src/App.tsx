import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import StudentDashboard from "@/pages/StudentDashboard";
import CounselorDashboard from "@/pages/CounselorDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import Journal from "@/pages/Journal";
import Sessions from "@/pages/Sessions";
import Community from "@/pages/Community";
import Resources from "@/pages/Resources";

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/">
        <ProtectedRoute requiredRole={["student"]}>
          <StudentDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard">
        <ProtectedRoute requiredRole={["student"]}>
          <StudentDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/counselor">
        <ProtectedRoute requiredRole={["counselor"]}>
          <CounselorDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/admin">
        <ProtectedRoute requiredRole={["administrator"]}>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/journal">
        <ProtectedRoute requiredRole={["student"]}>
          <Journal />
        </ProtectedRoute>
      </Route>
      <Route path="/sessions">
        <ProtectedRoute>
          <Sessions />
        </ProtectedRoute>
      </Route>
      <Route path="/community">
        <ProtectedRoute requiredRole={["student"]}>
          <Community />
        </ProtectedRoute>
      </Route>
      <Route path="/resources">
        <ProtectedRoute>
          <Resources />
        </ProtectedRoute>
      </Route>
      <Route path="/alerts">
        <ProtectedRoute requiredRole={["counselor"]}>
          <CounselorDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/analytics">
        <ProtectedRoute requiredRole={["administrator"]}>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/users">
        <ProtectedRoute requiredRole={["administrator"]}>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/content">
        <ProtectedRoute requiredRole={["administrator"]}>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
