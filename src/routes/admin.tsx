import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldAlert, BadgeCheck, Check, Trash2, Sparkles, Award } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ADMIN_EMAIL, getStoredTools, saveToolsToStorage, type Tool } from "@/lib/directory";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Control Panel — Iqra Directory" },
      { name: "description", content: "Review, approve and verify tool submissions." },
      { property: "og:title", content: "Admin Control Panel — Iqra Directory" },
      { property: "og:description", content: "Restricted admin area for Iqra Directory." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { user, isAdmin, loading } = useAuth();
  const queryClient = useQueryClient();
  const [toolsState, setToolsState] = useState<Tool[]>(getStoredTools());

  const userEmail = user?.email?.trim().toLowerCase() || "";
  const isStrictAdmin = userEmail === ADMIN_EMAIL.toLowerCase() || isAdmin;

  useEffect(() => {
    function handleUpdate() {
      setToolsState(getStoredTools());
    }
    window.addEventListener("iqra-tools-updated", handleUpdate);
    return () => window.removeEventListener("iqra-tools-updated", handleUpdate);
  }, []);

  const { data } = useQuery({
    queryKey: ["tools", "admin"],
    enabled: isStrictAdmin,
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from("tools")
          .select("*")
          .order("created_at", { ascending: false });
        if (data && data.length > 0) return data as unknown as Tool[];
        if (error) throw error;
      } catch (err) {
        console.warn("Using local tools state for admin view:", err);
      }
      return toolsState;
    },
  });

  const allTools = data || toolsState;

  function handleApprove(id: string) {
    const updated = allTools.map((t) => (t.id === id ? { ...t, status: "approved" as const } : t));
    saveToolsToStorage(updated);
    setToolsState(updated);
    queryClient.invalidateQueries({ queryKey: ["tools"] });
    toast.success("Tool approved and published live!");
  }

  function handleToggleVerify(id: string) {
    const updated = allTools.map((t) => {
      if (t.id === id) {
        const nextVerified = !(t.isVerified ?? t.is_verified ?? false);
        return {
          ...t,
          isVerified: nextVerified,
          is_verified: nextVerified,
          status: "approved" as const,
        };
      }
      return t;
    });
    saveToolsToStorage(updated);
    setToolsState(updated);
    queryClient.invalidateQueries({ queryKey: ["tools"] });
    toast.success("Verification badge updated!");
  }

  function handleToggleFeatured(id: string) {
    const updated = allTools.map((t) => {
      if (t.id === id) {
        const nextFeatured = !(t.isFeatured ?? t.is_featured ?? false);
        return {
          ...t,
          isFeatured: nextFeatured,
          is_featured: nextFeatured,
          status: "approved" as const,
        };
      }
      return t;
    });
    saveToolsToStorage(updated);
    setToolsState(updated);
    queryClient.invalidateQueries({ queryKey: ["tools"] });
    toast.success("Featured Top 10 status updated!");
  }

  function handleReject(id: string) {
    const updated = allTools.map((t) => (t.id === id ? { ...t, status: "rejected" as const } : t));
    saveToolsToStorage(updated);
    setToolsState(updated);
    queryClient.invalidateQueries({ queryKey: ["tools"] });
    toast.error("Tool submission rejected.");
  }

  function handleDelete(id: string) {
    const updated = allTools.filter((t) => t.id !== id);
    saveToolsToStorage(updated);
    setToolsState(updated);
    queryClient.invalidateQueries({ queryKey: ["tools"] });
    toast.success("Tool removed from directory database.");
  }

  if (loading)
    return <div className="shell py-24 text-muted-foreground">Verifying security credentials…</div>;

  // STRICT ACCESS DENIED GUARD
  if (!isStrictAdmin) {
    return (
      <div className="min-h-screen bg-background py-24">
        <div className="shell">
          <div className="glow-ring pulse-glow mx-auto max-w-lg rounded-3xl border-2 border-primary bg-card p-8 text-center shadow-2xl">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary text-black">
              <ShieldAlert className="size-8 stroke-[2.5]" />
            </div>
            <h1 className="mt-5 text-2xl font-black tracking-tight text-primary">
              Access Denied: Restricted Admin Privileges.
            </h1>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              This panel is strictly reserved for the directory owner (
              <span className="text-foreground font-mono">{ADMIN_EMAIL}</span>).
            </p>
          </div>
        </div>
      </div>
    );
  }

  const pending = allTools.filter((t) => t.status === "pending");
  const approved = allTools.filter((t) => t.status === "approved" || !t.status);
  const featuredTools = approved.filter((t) => t.isFeatured || t.is_featured);

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground">
      <div className="shell py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl">
              Admin <span className="text-primary">Control Panel</span>
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Authenticated as <span className="font-bold text-primary">{ADMIN_EMAIL}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Badge className="border-primary/50 bg-primary/20 text-xs font-black text-primary">
              {featuredTools.length}/10 Top Featured Slots Assigned
            </Badge>
          </div>
        </div>

        {/* Pending Submissions Queue */}
        <section className="mt-10">
          <h2 className="text-xl font-extrabold text-foreground mb-4 flex items-center gap-2">
            <span>Pending Submissions Queue</span>
            {pending.length > 0 && <span className="size-2 rounded-full bg-primary animate-ping" />}
          </h2>

          {pending.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
              No pending tool submissions in queue. All clear!
            </div>
          ) : (
            <div className="space-y-4">
              {pending.map((tool) => (
                <div
                  key={tool.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-primary/40 bg-card p-5 shadow-glow"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={
                        tool.logoUrl ||
                        tool.logo_url ||
                        `https://api.dicebear.com/9.x/identicon/svg?seed=${tool.name}`
                      }
                      alt={tool.name}
                      className="size-12 rounded-xl border border-border bg-elevated object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-foreground text-base">{tool.name}</h3>
                        <span className="rounded bg-primary/15 px-2 py-0.5 text-[10px] font-extrabold text-primary">
                          {tool.category}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {tool.shortDescription || tool.short_description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      onClick={() => handleApprove(tool.id)}
                      className="bg-primary font-extrabold text-black hover:bg-primary/90"
                    >
                      <Check className="size-4 mr-1 stroke-[3]" /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleVerify(tool.id)}
                      className="border-primary/50 text-primary font-bold hover:bg-primary/10"
                    >
                      <BadgeCheck className="size-4 mr-1" /> Verify
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleReject(tool.id)}
                      className="text-xs text-muted-foreground hover:text-destructive"
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Live Approved Listings & Featured Slot Management */}
        <section className="mt-12">
          <h2 className="text-xl font-extrabold text-foreground mb-4 flex items-center justify-between">
            <span>Approved Listings & Top 10 Slot Controls ({approved.length})</span>
            <span className="text-xs text-muted-foreground font-normal">
              Toggle Featured to place on Hero Grid
            </span>
          </h2>

          <div className="space-y-3">
            {approved.map((tool) => {
              const isFeat = tool.isFeatured || tool.is_featured;
              const isVer = tool.isVerified || tool.is_verified;
              return (
                <div
                  key={tool.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-4 transition-all ${
                    isFeat ? "border-primary/60 bg-primary/5" : "border-border bg-card"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        tool.logoUrl ||
                        tool.logo_url ||
                        `https://api.dicebear.com/9.x/identicon/svg?seed=${tool.name}`
                      }
                      alt={tool.name}
                      className="size-10 rounded-xl border border-border bg-elevated object-contain p-1"
                    />
                    <div>
                      <p className="flex items-center gap-1.5 font-bold text-foreground text-sm">
                        {tool.name}
                        {isVer && <BadgeCheck className="size-4 text-primary" />}
                        {isFeat && (
                          <Badge className="border-primary/50 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 px-2 py-0.5 text-[9px] font-black uppercase text-primary">
                            Top 10 Featured
                          </Badge>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {tool.category} • {tool.pricing || "$29 / mo"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant={isFeat ? "default" : "outline"}
                      onClick={() => handleToggleFeatured(tool.id)}
                      className={`h-8 text-xs font-bold ${
                        isFeat
                          ? "bg-primary text-black shadow-glow"
                          : "border-primary/40 text-primary hover:bg-primary/10"
                      }`}
                    >
                      <Sparkles className="size-3.5 mr-1" />
                      {isFeat ? "Remove Featured" : "Make Top 10 Featured"}
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleVerify(tool.id)}
                      className="h-8 text-xs border-primary/40 text-primary hover:bg-primary/10"
                    >
                      <BadgeCheck className="size-3.5 mr-1" />
                      {isVer ? "Unverify" : "Attach Verified Check"}
                    </Button>

                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(tool.id)}
                      className="h-8 text-xs"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
