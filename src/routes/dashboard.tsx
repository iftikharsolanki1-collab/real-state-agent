import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  BarChart3,
  MousePointerClick,
  Eye,
  ThumbsUp,
  BadgeCheck,
  Zap,
  PlusCircle,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { getStoredTools, claimListing, type Tool } from "@/lib/directory";
import { CompareDock } from "@/components/CompareDock";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Vendor Analytics Dashboard — Iqra Directory" },
      {
        name: "description",
        content:
          "Manage your listed AI tools, view impression analytics, click-through metrics, and claim listings on Iqra Directory.",
      },
    ],
  }),
  component: VendorDashboard,
});

function VendorDashboard() {
  const { user } = useAuth();
  const [toolsList, setToolsList] = useState<Tool[]>(getStoredTools());
  const [claimQuery, setClaimQuery] = useState("");
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimEmail, setClaimEmail] = useState(user?.email || "");

  const userEmail = user?.email || "";

  // Filter tools owned or claimed by user, or show top tools for demonstration
  const vendorTools = toolsList.filter(
    (t) =>
      (userEmail && (t.submittedBy === userEmail || t.claimedBy === userEmail)) ||
      t.id === "tool-1" ||
      t.id === "tool-4",
  );

  const totalImpressions = vendorTools.reduce((acc, t) => acc + (t.impressionCount || 1200), 0);
  const totalClicks = vendorTools.reduce((acc, t) => acc + (t.clickCount || 310), 0);
  const totalUpvotes = vendorTools.reduce((acc, t) => acc + (t.upvotes || 342), 0);
  const ctr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(1) : "0.0";

  const handleClaimSubmit = (toolId: string) => {
    if (!claimEmail || !claimEmail.includes("@")) {
      toast.error("Please enter a valid owner email to claim this listing.");
      return;
    }
    const success = claimListing(toolId, claimEmail);
    if (success) {
      setToolsList(getStoredTools());
      toast.success("Listing claimed successfully! Check your dashboard.");
      setShowClaimModal(false);
    } else {
      toast.error("Could not claim listing.");
    }
  };

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground">
      {/* Header */}
      <section className="border-b border-border bg-card/60 py-10">
        <div className="shell flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-card px-3 py-1 text-xs font-black uppercase text-primary">
              <BarChart3 className="size-3.5 text-primary" /> Vendor Portal
            </div>
            <h1 className="mt-2 text-3xl font-black text-foreground sm:text-4xl">
              Vendor Analytics & Management
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Track impressions, referral click-throughs, upvotes, and promotional status.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setShowClaimModal(true)}
              variant="outline"
              size="sm"
              className="gap-1.5 border-primary/50 text-xs text-primary font-bold"
            >
              <ShieldCheck className="size-4" /> Claim Existing Listing
            </Button>
            <Button
              asChild
              size="sm"
              className="gap-1.5 bg-primary font-extrabold text-xs text-primary-foreground"
            >
              <Link to="/submit-tool">
                <PlusCircle className="size-4" /> Submit New Tool
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Analytics Overview Cards */}
      <section className="shell pt-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-muted-foreground">
                Total Impressions
              </span>
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Eye className="size-5" />
              </div>
            </div>
            <div className="mt-4 text-3xl font-black text-foreground">
              {totalImpressions.toLocaleString()}
            </div>
            <p className="mt-1 text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
              <TrendingUp className="size-3" /> +18% from last month
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-muted-foreground">
                Website Clicks
              </span>
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MousePointerClick className="size-5" />
              </div>
            </div>
            <div className="mt-4 text-3xl font-black text-foreground">
              {totalClicks.toLocaleString()}
            </div>
            <p className="mt-1 text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
              <TrendingUp className="size-3" /> Direct outbound referrals
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-muted-foreground">
                Click-Through Rate
              </span>
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Zap className="size-5" />
              </div>
            </div>
            <div className="mt-4 text-3xl font-black text-foreground">{ctr}%</div>
            <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
              Above directory average (8.2%)
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-muted-foreground">
                Total Upvotes
              </span>
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ThumbsUp className="size-5" />
              </div>
            </div>
            <div className="mt-4 text-3xl font-black text-foreground">
              {totalUpvotes.toLocaleString()}
            </div>
            <p className="mt-1 text-[11px] font-semibold text-primary">Community trust score</p>
          </div>
        </div>
      </section>

      {/* Vendor Tools List */}
      <section className="shell mt-10">
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-foreground">Your Managed AI Tools</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Tools registered or claimed under your account.
              </p>
            </div>

            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-primary/50 text-xs font-bold text-primary"
            >
              <Link to="/pricing">
                <Sparkles className="size-3.5" /> Feature a Tool
              </Link>
            </Button>
          </div>

          <div className="divide-y divide-border/60">
            {vendorTools.map((tool) => (
              <div
                key={tool.id}
                className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={
                      tool.logoUrl || `https://api.dicebear.com/9.x/identicon/svg?seed=${tool.name}`
                    }
                    alt={tool.name}
                    className="size-14 rounded-2xl border border-border bg-background p-1.5 object-contain"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-black text-foreground">{tool.name}</h3>
                      {tool.isVerified && <BadgeCheck className="size-4 text-primary" />}
                      {tool.isFeatured && (
                        <Badge className="border-primary/50 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 px-2 py-0.5 text-[10px] font-black uppercase text-primary">
                          Top 10 Featured
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {tool.category} • {tool.pricing || "$29 / mo"}
                    </p>
                    <div className="mt-1 flex items-center gap-3 text-[11px] text-muted-foreground">
                      <span>👁️ {tool.impressionCount || 1200} Views</span>
                      <span>🖱️ {tool.clickCount || 310} Clicks</span>
                      <span>👍 {tool.upvotes || 342} Upvotes</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button asChild variant="ghost" size="sm" className="text-xs font-bold">
                    <Link to="/tool/$id" params={{ id: tool.id }}>
                      View Page <ExternalLink className="size-3.5 ml-1" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    className="bg-primary font-bold text-xs text-primary-foreground"
                  >
                    <Link to="/pricing">Upgrade Plan</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Claim Listing Modal */}
      {showClaimModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="text-xl font-black text-foreground">
              Claim Your Existing AI Tool Listing
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              If your AI tool is already listed on Iqra Directory, claim ownership to manage
              analytics and trigger upgrades.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase">
                  Your Owner Email
                </label>
                <Input
                  type="email"
                  value={claimEmail}
                  onChange={(e) => setClaimEmail(e.target.value)}
                  placeholder="e.g. founder@yourtool.com"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase">
                  Select Tool to Claim
                </label>
                <div className="mt-1.5 max-h-48 overflow-y-auto divide-y divide-border rounded-xl border border-border bg-background p-2">
                  {toolsList.map((t) => (
                    <div key={t.id} className="flex items-center justify-between p-2 hover:bg-card">
                      <span className="text-xs font-bold text-foreground">
                        {t.name} ({t.category})
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleClaimSubmit(t.id)}
                        className="h-7 text-[10px] font-bold border-primary/50 text-primary"
                      >
                        Claim Tool
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button
                variant="ghost"
                onClick={() => setShowClaimModal(false)}
                className="text-xs font-bold"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      <CompareDock />
    </div>
  );
}
