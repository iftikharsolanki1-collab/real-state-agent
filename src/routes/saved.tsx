import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bookmark } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { handleGoogleSignIn } from "@/lib/auth";
import { ToolCard } from "@/components/ToolCard";
import { Button } from "@/components/ui/button";
import { getStoredTools, type Tool } from "@/lib/directory";
import { CompareDock } from "@/components/CompareDock";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved Tools — Iqra Directory" },
      {
        name: "description",
        content: "Your bookmarked B2B software and AI tools, saved for later on Iqra Directory.",
      },
      { property: "og:title", content: "Saved Tools — Iqra Directory" },
      { property: "og:description", content: "Your bookmarked B2B software and AI tools." },
    ],
  }),
  component: SavedTools,
});

function SavedTools() {
  const { user, loading } = useAuth();
  const [localSavedIds, setLocalSavedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("iqra_saved_tools");
      if (raw) setLocalSavedIds(JSON.parse(raw));
    } catch (err) {
      console.warn("Failed to load local saved tools:", err);
    }
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["saved-tools-list", user?.id ?? "anon"],
    queryFn: async () => {
      try {
        const { data: saved } = await supabase.from("saved_tools").select("tool_id");
        const ids = (saved ?? []).map((row) => row.tool_id);
        const allIds = Array.from(new Set([...ids, ...localSavedIds]));

        const allStored = getStoredTools();
        return allStored.filter((t) => allIds.includes(t.id));
      } catch (err) {
        console.warn("Using local saved tools fallback:", err);
        const allStored = getStoredTools();
        return allStored.filter((t) => localSavedIds.includes(t.id));
      }
    },
  });

  if (loading) return <div className="shell py-24 text-muted-foreground">Loading saved items…</div>;

  const tools = data ?? [];

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground">
      <div className="shell py-12">
        <h1 className="rise-in text-3xl font-black tracking-tight text-foreground sm:text-4xl">
          Saved <span className="text-primary font-black">Tools</span>
        </h1>
        <p
          className="rise-in mt-2 text-sm text-muted-foreground"
          style={{ animationDelay: "60ms" }}
        >
          Your bookmarked software shortlist, accessible anytime.
        </p>

        {isLoading ? (
          <p className="mt-10 text-muted-foreground text-sm">Loading tools…</p>
        ) : tools.length === 0 ? (
          <div className="rise-in mt-12 rounded-3xl border border-border bg-card p-12 text-center">
            <div className="pulse-glow mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/20 text-primary">
              <Bookmark className="size-7" />
            </div>
            <p className="mt-4 text-xl font-bold text-foreground">No Saved Tools Yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Click the bookmark icon on any tool card to save it to your personal shortlist.
            </p>
            <Button asChild className="mt-6 bg-primary font-bold text-primary-foreground">
              <Link to="/">Browse Tool Directory</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool, i) => (
              <ToolCard key={tool.id} tool={tool} index={i} />
            ))}
          </div>
        )}
      </div>

      <CompareDock />
    </div>
  );
}
