import { useEffect, useState, useCallback } from "react";
import { Link } from "@tanstack/react-router";
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  BadgeCheck,
  ExternalLink,
  PlusCircle,
  RefreshCw,
  Tag,
  Calendar,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getStoredTools, type Tool, type ToolStatus } from "@/lib/directory";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "motion/react";

interface UserSubmissionHistoryProps {
  userEmail?: string | null;
  userId?: string | null;
  onNavigateToSubmit?: () => void;
}

interface RawDbTool {
  id: string;
  name: string;
  short_description?: string;
  shortDescription?: string;
  full_description?: string;
  fullDescription?: string;
  category?: string;
  website_url?: string;
  websiteUrl?: string;
  logo_url?: string;
  logoUrl?: string;
  is_verified?: boolean;
  isVerified?: boolean;
  status?: string;
  pros?: string[];
  cons?: string[];
  pricing?: string;
  submitted_by?: string;
  created_at?: string;
  createdAt?: string;
}

export function UserSubmissionHistory({
  userEmail,
  userId,
  onNavigateToSubmit,
}: UserSubmissionHistoryProps) {
  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUserSubmissions = useCallback(
    async (isInitialLoad = false) => {
      if (isInitialLoad) setLoading(true);
      try {
        // 1. Get from Local Storage
        const stored = getStoredTools();
        const localMatches = stored.filter(
          (t) =>
            (userEmail && t.submittedBy?.toLowerCase() === userEmail.toLowerCase()) ||
            (userId && t.submittedBy === userId),
        );

        // 2. Query Supabase DB for remote submissions if configured
        let dbMatches: Tool[] = [];
        if (userId || userEmail) {
          try {
            const { data, error } = await supabase
              .from("tools")
              .select("*")
              .or(`submitted_by.eq.${userId},submitted_by.eq.${userEmail}`);

            if (!error && data) {
              dbMatches = (data as RawDbTool[]).map((d) => ({
                id: d.id,
                name: d.name,
                shortDescription: d.short_description || d.shortDescription || "",
                fullDescription: d.full_description || d.fullDescription || "",
                category: d.category || "B2B Automation",
                websiteUrl: d.website_url || d.websiteUrl || "",
                logoUrl:
                  d.logo_url ||
                  d.logoUrl ||
                  `https://api.dicebear.com/9.x/identicon/svg?seed=${encodeURIComponent(d.name)}`,
                isVerified: Boolean(d.is_verified ?? d.isVerified),
                status: (d.status as ToolStatus) || "pending",
                pros: d.pros || [],
                cons: d.cons || [],
                pricing: d.pricing || undefined,
                submittedBy: d.submitted_by || userEmail,
                createdAt: d.created_at || d.createdAt || new Date().toISOString(),
              }));
            }
          } catch (dbErr) {
            console.warn("Supabase history fetch notice:", dbErr);
          }
        }

        // 3. Merge and deduplicate by ID
        const map = new Map<string, Tool>();
        for (const t of [...dbMatches, ...localMatches]) {
          map.set(t.id, t);
        }

        const sorted = Array.from(map.values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );

        setTools(sorted);
      } catch (err) {
        console.error("Failed to load user submissions:", err);
      } finally {
        setLoading(false);
      }
    },
    [userEmail, userId],
  );

  useEffect(() => {
    fetchUserSubmissions(true);

    const handleUpdate = () => fetchUserSubmissions(false);
    window.addEventListener("iqra-tools-updated", handleUpdate);
    return () => window.removeEventListener("iqra-tools-updated", handleUpdate);
  }, [fetchUserSubmissions]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <RefreshCw className="mb-3 size-6 animate-spin text-primary" />
        <p className="text-sm font-medium">Fetching your submission history…</p>
      </div>
    );
  }

  if (tools.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-card/40 p-8 text-center sm:p-12">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-primary/40 bg-primary/10 text-primary">
          <Clock className="size-7" />
        </div>
        <h3 className="mt-4 text-xl font-bold text-foreground">No Tool Submissions Yet</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          You haven't submitted any B2B software or AI tools to Iqra Directory. List your product
          today to get indexed and gain global visibility!
        </p>
        {onNavigateToSubmit && (
          <Button
            onClick={onNavigateToSubmit}
            size="lg"
            className="mt-6 gap-2 bg-primary font-bold text-primary-foreground hover:scale-[1.01]"
          >
            <PlusCircle className="size-5 text-black" />
            Submit Your First Product
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-foreground">My Submissions History</h2>
          <p className="text-xs text-muted-foreground">
            Track review status, fast-track verifications, and directory live links.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchUserSubmissions}
          className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <RefreshCw className="size-3.5" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4">
        <AnimatePresence>
          {tools.map((tool, idx) => {
            const isApproved = tool.status === "approved";
            const isPending = tool.status === "pending";
            const isRejected = tool.status === "rejected";

            return (
              <motion.div
                key={tool.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group relative flex flex-col justify-between rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all hover:border-primary/50 hover:bg-card sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={tool.logoUrl}
                    alt={tool.name}
                    className="size-12 shrink-0 rounded-xl border border-border/80 bg-background object-contain p-1.5 shadow-sm"
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-foreground group-hover:text-primary">
                        {tool.name}
                      </h3>

                      {/* Status Badges */}
                      {isApproved && (
                        <Badge
                          variant="outline"
                          className="gap-1 border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400"
                        >
                          <CheckCircle2 className="size-3 text-emerald-500" />
                          Live & Approved
                        </Badge>
                      )}

                      {isPending && (
                        <Badge
                          variant="outline"
                          className="gap-1 border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400"
                        >
                          <Clock className="size-3 text-amber-500" />
                          Pending Review
                        </Badge>
                      )}

                      {isRejected && (
                        <Badge
                          variant="outline"
                          className="gap-1 border-rose-500/40 bg-rose-500/10 px-2 py-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-400"
                        >
                          <AlertCircle className="size-3 text-rose-500" />
                          Needs Revision
                        </Badge>
                      )}

                      {tool.isVerified && (
                        <Badge
                          variant="outline"
                          className="gap-1 border-primary/50 bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary"
                        >
                          <BadgeCheck className="size-3 text-primary" />
                          Verified
                        </Badge>
                      )}
                    </div>

                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {tool.shortDescription}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-muted-foreground">
                      <span className="flex items-center gap-1 font-medium text-foreground">
                        <Tag className="size-3 text-primary" />
                        {tool.category}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="size-3 text-muted-foreground" />
                        {new Date(tool.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      {tool.pricing && (
                        <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-bold text-foreground">
                          {tool.pricing}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-3 sm:mt-0 sm:border-0 sm:pt-0">
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs font-semibold"
                  >
                    <Link to="/tool/$id" params={{ id: tool.id }}>
                      View Page
                    </Link>
                  </Button>

                  {tool.websiteUrl && (
                    <Button
                      asChild
                      variant="ghost"
                      size="icon"
                      className="size-8 text-muted-foreground hover:text-foreground"
                    >
                      <a
                        href={tool.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Visit Website"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    </Button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
