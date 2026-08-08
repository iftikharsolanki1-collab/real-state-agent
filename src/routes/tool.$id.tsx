import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  BadgeCheck,
  ArrowUpRight,
  Check,
  X,
  ArrowLeft,
  Scale,
  ThumbsUp,
  Globe,
  Zap,
  Sparkles,
  Layers,
  Star,
  CheckCircle2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getStoredTools, incrementToolUpvote, recordToolClick, type Tool } from "@/lib/directory";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SaveButton } from "@/components/SaveButton";
import { Reviews } from "@/components/Reviews";
import { AudioBriefPlayer } from "@/components/AudioBriefPlayer";
import { RoiCalculator } from "@/components/RoiCalculator";
import { CompareDock } from "@/components/CompareDock";
import { ToolCard } from "@/components/ToolCard";
import { useCompareStore } from "@/hooks/useCompareStore";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export const Route = createFileRoute("/tool/$id")({
  head: () => ({
    meta: [
      { title: "Tool Details, Pricing & Alternatives — Iqra Directory" },
      {
        name: "description",
        content:
          "Detailed feature audit, pros & cons, audio summary, pricing table, and verified alternatives for this AI tool.",
      },
      { property: "og:title", content: "Tool Details & Pricing — Iqra Directory" },
      {
        property: "og:description",
        content:
          "Detailed feature audit, pros & cons, audio summary, pricing table, and verified alternatives for this AI tool.",
      },
    ],
  }),
  component: ToolDetail,
});

function ToolDetail() {
  const { id } = Route.useParams();
  const { compareIds, toggleTool } = useCompareStore();
  const isCompared = compareIds.includes(id);

  const { data, isLoading } = useQuery({
    queryKey: ["tool", id],
    queryFn: async () => {
      try {
        const { data, error } = await supabase.from("tools").select("*").eq("id", id).maybeSingle();
        if (data) return data as unknown as Tool;
        const allStored = getStoredTools();
        const fallback = allStored.find((t) => t.id === id);
        if (fallback) return fallback;
        if (error) throw error;
        return null;
      } catch (err) {
        console.warn("Error fetching tool details from Supabase:", err);
        const allStored = getStoredTools();
        return allStored.find((t) => t.id === id) ?? allStored[0] ?? null;
      }
    },
  });

  const allStored = getStoredTools();

  const [upvotes, setUpvotes] = useState<number | null>(null);
  const [hasUpvoted, setHasUpvoted] = useState(false);

  if (isLoading) {
    return (
      <div className="shell py-16">
        <Skeleton className="h-72 w-full rounded-2xl bg-card" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="shell py-24 text-center">
        <h1 className="text-3xl font-black text-foreground">Tool Not Found</h1>
        <p className="mt-2 text-muted-foreground">
          It may have been removed or is undergoing verification.
        </p>
        <Button asChild className="mt-6 font-bold bg-primary text-primary-foreground">
          <Link to="/">Back to directory</Link>
        </Button>
      </div>
    );
  }

  const name = data.name;
  const shortDescription = data.shortDescription || data.short_description || "";
  const fullDescription = data.fullDescription || data.full_description || shortDescription;
  const logoUrl =
    data.logoUrl ||
    data.logo_url ||
    `https://api.dicebear.com/9.x/identicon/svg?seed=${encodeURIComponent(name)}`;
  const websiteUrl = data.websiteUrl || data.website_url || "#";
  const category = data.category || "B2B Automation";
  const isVerified = data.isVerified ?? data.is_verified ?? false;
  const isFeatured = data.isFeatured ?? data.is_featured ?? false;
  const pricing = data.pricing || "$29 / mo";
  const pricingType = data.pricingType || "Freemium";
  const currentUpvotes = upvotes !== null ? upvotes : data.upvotes || 0;

  const pros =
    data.pros && data.pros.length > 0
      ? data.pros
      : ["Verified API integrations", "24/7 priority support", "SOC-2 Type II Security compliance"];
  const cons = data.cons && data.cons.length > 0 ? data.cons : ["Requires initial API key setup"];

  const keyFeatures =
    data.keyFeatures && data.keyFeatures.length > 0
      ? data.keyFeatures
      : [
          "Autonomous AI workflow engine",
          "Real-time analytics and tracking",
          "Seamless third-party API webhooks",
          "Enterprise grade multi-tenant security",
        ];

  const screenshots =
    data.screenshots && data.screenshots.length > 0
      ? data.screenshots
      : [
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
        ];

  // Dynamic Alternatives in same category
  const alternatives = allStored
    .filter((t) => t.id !== data.id && (t.category === category || category === "All"))
    .slice(0, 3);

  const handleUpvote = () => {
    if (hasUpvoted) {
      toast.info("You already upvoted this tool.");
      return;
    }
    const updated = incrementToolUpvote(data.id);
    setUpvotes(updated);
    setHasUpvoted(true);
    toast.success(`Upvoted ${name}!`);
  };

  const handleOutboundClick = () => {
    recordToolClick(data.id);
  };

  const handleCompareToggle = () => {
    const success = toggleTool(data.id);
    if (success && !isCompared) {
      toast.success(`Added ${name} to compare dock`);
    } else if (!success && !isCompared) {
      toast.error("Comparison limit reached (max 3 tools)");
    }
  };

  // SoftwareApplication Schema JSON-LD for Rich Snippets
  const schemaJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: name,
    description: shortDescription,
    applicationCategory: category,
    operatingSystem: "Web-based",
    offers: {
      "@type": "Offer",
      price: pricing,
      priceCurrency: "USD",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: data.rating || 4.8,
      ratingCount: data.reviewsCount || 12,
    },
  };

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground">
      {/* JSON-LD Schema Script */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJsonLd) }}
      />

      <div className="shell py-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" /> Back to Directory
        </Link>

        {/* Hero Detail Header */}
        <header className="rise-in mt-6 flex flex-wrap items-start justify-between gap-6 rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row items-start gap-5 min-w-0 flex-1">
            <img
              src={logoUrl}
              alt={`${name} logo`}
              className="size-20 shrink-0 rounded-2xl border border-border bg-background p-2 object-contain shadow-md"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl">
                  {name}
                </h1>
                {isVerified && (
                  <Badge className="gap-1 border-primary/50 bg-primary/10 px-3 py-1 text-xs font-black uppercase text-primary">
                    <BadgeCheck className="size-4 text-primary" /> Verified AI Tool
                  </Badge>
                )}
                {isFeatured && (
                  <Badge className="gap-1 border-primary/50 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 px-2.5 py-1 text-xs font-black uppercase text-primary">
                    <Sparkles className="size-3.5 text-primary" /> Top 10 Featured
                  </Badge>
                )}
              </div>

              <div className="mt-2 flex items-center gap-3 text-xs">
                <span className="font-extrabold uppercase tracking-wider text-primary">
                  {category}
                </span>
                <span className="text-muted-foreground">•</span>
                <Badge variant="outline" className="text-[11px] font-bold">
                  {pricingType}
                </Badge>
                <span className="text-muted-foreground">•</span>
                <span className="font-bold text-foreground">{pricing}</span>
                {data.rating ? (
                  <>
                    <span className="text-muted-foreground">•</span>
                    <span className="flex items-center gap-1 font-bold text-amber-400">
                      <Star className="size-3.5 fill-amber-400 stroke-amber-400" />
                      {data.rating.toFixed(1)} ({data.reviewsCount || 8} reviews)
                    </span>
                  </>
                ) : null}
              </div>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {shortDescription}
              </p>
            </div>
          </div>

          {/* Header Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="lg"
              onClick={handleUpvote}
              className={`gap-2 font-bold transition-all ${
                hasUpvoted
                  ? "border-primary/60 bg-primary/20 text-primary"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <ThumbsUp className="size-4 text-primary" />
              <span>Upvote ({currentUpvotes})</span>
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={handleCompareToggle}
              className={`gap-2 font-bold transition-all ${
                isCompared
                  ? "border-primary bg-primary/20 text-primary"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <Scale className="size-4" />
              <span>{isCompared ? "Compared" : "Compare"}</span>
            </Button>

            <SaveButton toolId={data.id} size="lg" />

            <Button
              asChild
              size="lg"
              onClick={handleOutboundClick}
              className="bg-primary font-black text-primary-foreground hover:bg-primary/90 shadow-glow"
            >
              <a href={websiteUrl} target="_blank" rel="noreferrer noopener">
                Visit Website <Globe className="size-4 ml-1.5" />
              </a>
            </Button>
          </div>
        </header>

        {/* 30-Second AI Audio Brief Player */}
        <div className="rise-in mt-6" style={{ animationDelay: "80ms" }}>
          <AudioBriefPlayer toolName={name} shortDescription={shortDescription} />
        </div>

        {/* Screenshot Gallery */}
        {screenshots.length > 0 && (
          <section
            className="rise-in mt-6 rounded-3xl border border-border bg-card p-6 sm:p-8"
            style={{ animationDelay: "100ms" }}
          >
            <h2 className="text-xl font-extrabold text-foreground flex items-center gap-2">
              <Layers className="size-5 text-primary" /> Product Screenshots & Demo
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {screenshots.map((img, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm"
                >
                  <img
                    src={img}
                    alt={`${name} screenshot ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-56 object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Detailed Product Overview & Key Features */}
        <div className="mt-6 grid gap-6 md:grid-cols-12">
          {/* Detailed Overview */}
          <section
            className="rise-in rounded-3xl border border-border bg-card p-6 sm:p-8 md:col-span-7"
            style={{ animationDelay: "120ms" }}
          >
            <h2 className="text-xl font-extrabold text-foreground">Detailed Overview</h2>
            <p className="mt-3 leading-relaxed whitespace-pre-line text-sm text-muted-foreground">
              {fullDescription}
            </p>
          </section>

          {/* Key Features List */}
          <section
            className="rise-in rounded-3xl border border-border bg-card p-6 sm:p-8 md:col-span-5"
            style={{ animationDelay: "140ms" }}
          >
            <h2 className="text-xl font-extrabold text-foreground flex items-center gap-2">
              <Zap className="size-5 text-primary" /> Key Features
            </h2>
            <ul className="mt-4 space-y-3">
              {keyFeatures.map((feat, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs font-semibold text-foreground"
                >
                  <CheckCircle2 className="size-4 text-primary shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Detailed Pricing Table (Free vs Paid Tier Breakdown) */}
        <section
          className="rise-in mt-6 rounded-3xl border border-border bg-card p-6 sm:p-8"
          style={{ animationDelay: "160ms" }}
        >
          <h2 className="text-xl font-extrabold text-foreground mb-4">Pricing Breakdown</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border/80 bg-background/50 p-5">
              <div className="text-xs font-black uppercase text-muted-foreground">Free Tier</div>
              <div className="mt-1 text-xl font-black text-foreground">Free Preview</div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {data.freeTierDetails ||
                  "Generous free tier available for individual testing and setup."}
              </p>
            </div>

            <div className="rounded-2xl border border-primary/50 bg-primary/10 p-5">
              <div className="text-xs font-black uppercase text-primary">Pro Tier</div>
              <div className="mt-1 text-xl font-black text-foreground">{pricing}</div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {data.paidTierDetails ||
                  "Full feature access, priority customer support, SOC-2 compliance, and API webhooks."}
              </p>
            </div>
          </div>
        </section>

        {/* Interactive ROI Calculator */}
        <div className="rise-in mt-6" style={{ animationDelay: "180ms" }}>
          <RoiCalculator toolName={name} />
        </div>

        {/* Pros & Cons */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <section
            className="rise-in rounded-3xl border border-border bg-card p-6 sm:p-8"
            style={{ animationDelay: "200ms" }}
          >
            <h2 className="text-lg font-bold text-foreground">Verified Advantages</h2>
            <ul className="mt-4 space-y-3">
              {pros.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            className="rise-in rounded-3xl border border-border bg-card p-6 sm:p-8"
            style={{ animationDelay: "220ms" }}
          >
            <h2 className="text-lg font-bold text-foreground">Important Considerations</h2>
            <ul className="mt-4 space-y-3">
              {cons.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <X className="mt-0.5 size-4 shrink-0 text-destructive" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Alternatives to [Tool Name] Section */}
        {alternatives.length > 0 && (
          <section className="mt-12 rounded-3xl border border-border bg-card/60 p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-foreground">Top Alternatives to {name}</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Compare similar AI tools in {category}
                </p>
              </div>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="text-xs font-extrabold text-primary"
              >
                <Link to="/">View All Tools</Link>
              </Button>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {alternatives.map((altTool, idx) => (
                <ToolCard key={altTool.id} tool={altTool} index={idx} />
              ))}
            </div>
          </section>
        )}

        {/* User Reviews */}
        <div className="mt-12">
          <Reviews toolId={data.id} />
        </div>
      </div>

      <CompareDock />
    </div>
  );
}
