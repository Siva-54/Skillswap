import { useAuth } from "@/hooks/useAuth";
import { AuthForm } from "@/components/auth/AuthForm";
import { Dashboard } from "@/pages/Dashboard";
import { Loader2 } from "lucide-react";

function App() {
  const { user, loading } = useAuth();

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="size-12 animate-spin text-primary mx-auto" />
          <p className="text-sm text-muted-foreground">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  // Show auth form if not logged in
  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              SkillSwap
            </h1>
            <p className="text-muted-foreground">
              Connect, learn, and grow together
            </p>
          </div>
          <AuthForm />
        </div>
      </div>
    );
  }

  // Show authenticated dashboard
  return <Dashboard />;
}

export default App;
