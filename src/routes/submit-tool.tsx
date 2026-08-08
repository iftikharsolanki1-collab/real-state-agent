import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/hooks/useAuth";
import { handleGoogleSignIn } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { SubmitProductForm } from "@/components/SubmitProductForm";
import { UserSubmissionHistory } from "@/components/UserSubmissionHistory";
import { PlusCircle, History } from "lucide-react";

export const Route = createFileRoute("/submit-tool")({
  head: () => ({
    meta: [
      { title: "Submit your product — Iqra Directory" },
      {
        name: "description",
        content:
          "List your B2B software or AI product on Iqra Directory. Free submission, with optional fast-track verification.",
      },
      { property: "og:title", content: "Submit your product — Iqra Directory" },
      {
        property: "og:description",
        content: "List your B2B software or AI product on Iqra Directory.",
      },
    ],
  }),
  component: SubmitTool,
});

function SubmitTool() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<"submit" | "history">("submit");

  if (loading) return <div className="shell py-24 text-muted-foreground">Loading…</div>;

  if (!user) {
    return (
      <div className="shell py-24 text-center">
        <h1 className="text-3xl font-extrabold">Submit your product</h1>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Sign in to submit and list your product or tool on Iqra Directory.
        </p>
        <Button size="lg" className="mt-6" onClick={() => handleGoogleSignIn()}>
          Sign in with Google
        </Button>
      </div>
    );
  }

  return (
    <div className="shell max-w-3xl py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="rise-in text-3xl font-extrabold sm:text-4xl">
            Product <span className="text-primary">Portal</span>
          </h1>
          <p className="rise-in mt-1 text-muted-foreground" style={{ animationDelay: "60ms" }}>
            Submit new tools or view your submission history.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="rise-in flex items-center rounded-2xl border border-border bg-card p-1 shadow-sm">
          <button
            onClick={() => setActiveTab("submit")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all ${
              activeTab === "submit"
                ? "bg-primary text-primary-foreground shadow-glow"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <PlusCircle className="size-4" />
            Submit New Tool
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all ${
              activeTab === "history"
                ? "bg-primary text-primary-foreground shadow-glow"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <History className="size-4" />
            Submission History
          </button>
        </div>
      </div>

      <div className="rise-in mt-8" style={{ animationDelay: "120ms" }}>
        {activeTab === "submit" ? (
          <SubmitProductForm onSuccessCallback={() => setActiveTab("history")} />
        ) : (
          <UserSubmissionHistory
            userEmail={user.email}
            userId={user.id}
            onNavigateToSubmit={() => setActiveTab("submit")}
          />
        )}
      </div>
    </div>
  );
}
