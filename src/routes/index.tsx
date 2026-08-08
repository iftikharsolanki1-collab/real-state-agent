import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState, useEffect, useRef } from "react";
import {
  Search,
  Sparkles,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Mail,
  Zap,
  TrendingUp,
  Clock,
  Star,
  Award,
  Filter,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  CATEGORIES,
  PRICING_TYPES,
  getStoredTools,
  SEED_TOOLS,
  type Tool,
  type PricingType,
  recordToolImpression,
} from "@/lib/directory";
import { ToolCard } from "@/components/ToolCard";
import { CompareDock } from "@/components/CompareDock";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Iqra Directory — Modern B2B & AI Tools Directory" },
      {
        name: "description",
        content:
          "Discover, compare, and deploy verified AI tools, B2B software, marketing suites, and developer infrastructure with Iqra Directory.",
      },
      {
        property: "og:title",
        content: "Iqra Directory — Modern B2B & AI Tools Directory",
      },
      {
        property: "og:description",
        content:
          "Discover, compare, and deploy verified AI tools, B2B software, marketing suites, and developer infrastructure with Iqra Directory.",
      },
    ],
  }),
  component: Home,
});

type SortOption = "upvotes" | "newest" | "rating";

function Home() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [pricingFilter, setPricingFilter] = useState<string>("All Pricing");
  const [sortBy, setSortBy] = useState<SortOption>("upvotes");
  const [localTools, setLocalTools] = useState<Tool[]>(SEED_TOOLS);
  const [searchFocused, setSearchFocused] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalTools(getStoredTools());
    function handleUpdate() {
      setLocalTools(getStoredTools());
    }
    window.addEventListener("iqra-tools-updated", handleUpdate);
    return () => window.removeEventListener("iqra-tools-updated", handleUpdate);
  }, []);

  // Handle outside click for search overlay
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["tools", "approved"],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from("tools")
          .select("*")
          .eq("status", "approved")
          .order("is_verified", { ascending: false })
          .order("created_at", { ascending: false });

        if (error || !data || data.length === 0) {
          return getStoredTools();
        }
        return data as unknown as Tool[];
      } catch (err) {
        console.warn("Using local stored tools dataset:", err);
        return getStoredTools();
      }
    },
  });

  const allTools = useMemo(() => {
    const fetched = data && data.length > 0 ? data : localTools;
    const combined = [...localTools];
    fetched.forEach((f) => {
      if (!combined.some((c) => c.id === f.id)) {
        combined.push(f);
      }
    });
    return combined.filter((t) => t.status === "approved" || !t.status);
  }, [data, localTools]);

  // Record impressions for visible tools once per session
  const recordedImpressionsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (allTools.length > 0) {
      allTools.slice(0, 10).forEach((t) => {
        if (!recordedImpressionsRef.current.has(t.id)) {
          recordedImpressionsRef.current.add(t.id);
          recordToolImpression(t.id);
        }
      });
    }
  }, [allTools]);

  // Auto-complete suggestions
  const searchSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allTools
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.shortDescription || t.short_description || "").toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [allTools, query]);

  // Top 10 Featured Sponsored AI Tools
  const top10Featured = useMemo(() => {
    const featured = allTools.filter((t) => t.isFeatured || t.is_featured);
    if (featured.length >= 10) return featured.slice(0, 10);
    // Fill remaining up to 10 with highly upvoted verified tools if featured tools < 10
    const remaining = allTools.filter((t) => !(t.isFeatured || t.is_featured));
    return [...featured, ...remaining].slice(0, 10);
  }, [allTools]);

  // Main filtered & sorted tools
  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = allTools.filter((tool) => {
      const matchesCategory = category === "All" || tool.category === category;
      const toolPricingType = tool.pricingType || "Freemium";
      const matchesPricing = pricingFilter === "All Pricing" || toolPricingType === pricingFilter;
      const sDesc = tool.shortDescription || tool.short_description || "";
      const fDesc = tool.fullDescription || tool.full_description || "";
      const matchesQuery =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        sDesc.toLowerCase().includes(q) ||
        fDesc.toLowerCase().includes(q);
      return matchesCategory && matchesPricing && matchesQuery;
    });

    // Sort logic
    list = [...list].sort((a, b) => {
      if (sortBy === "upvotes") {
        return (b.upvotes || 0) - (a.upvotes || 0);
      }
      if (sortBy === "rating") {
        return (b.rating || 0) - (a.rating || 0);
      }
      if (sortBy === "newest") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return 0;
    });

    return list;
  }, [allTools, query, category, pricingFilter, sortBy]);

  // Tool of the Week
  const toolOfTheWeek = useMemo(() => {
    return allTools.find((t) => t.isVerified && (t.isFeatured || t.is_featured)) || allTools[0];
  }, [allTools]);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !emailInput.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setSubscribed(true);
    toast.success("Subscribed! You'll receive our weekly top AI tools digest.");
  };

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground">
      {/* Hero & Smart Search Section */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-card/80 via-background to-background">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 size-[42rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="shell relative py-12 text-center sm:py-20">
          <div className="rise-in inline-flex items-center gap-2 rounded-full border border-primary/40 bg-card/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-primary shadow-sm backdrop-blur">
            <Sparkles className="size-3.5 text-primary" />
            <span>High-Converting AI Software Directory</span>
          </div>

          <h1
            className="rise-in mt-6 text-4xl font-black tracking-tight text-foreground sm:text-6xl lg:text-7xl"
            style={{ animationDelay: "80ms" }}
          >
            Discover <span className="text-primary">Iqra AI Directory</span>
          </h1>

          <p
            className="rise-in mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg"
            style={{ animationDelay: "160ms" }}
          >
            Explore 1,000+ verified B2B automation tools, generative media suites, and developer
            copilots. Search, compare, and scale with real user reviews.
          </p>

          {/* Smart Auto-Complete Search Bar */}
          <div
            ref={searchContainerRef}
            className="rise-in relative mx-auto mt-8 max-w-2xl"
            style={{ animationDelay: "220ms" }}
          >
            <div
              className={`glow-ring flex items-center gap-3 rounded-2xl border bg-card px-4 py-3.5 transition-all shadow-lg ${
                searchFocused
                  ? "border-primary ring-2 ring-primary/30"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <Search className="size-5 shrink-0 text-primary" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onFocus={() => setSearchFocused(true)}
                placeholder="Type to search tools, e.g. 'AutomaFlow', 'SEO', 'Video'..."
                aria-label="Search AI tools"
                className="w-full bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="rounded-lg px-2 py-1 text-xs font-bold text-muted-foreground hover:text-foreground"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Auto-Complete Dropdown Menu */}
            <AnimatePresence>
              {searchFocused && searchSuggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-border bg-card/95 p-2 shadow-2xl backdrop-blur-xl text-left"
                >
                  <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                    Instant Search Results
                  </div>
                  <div className="divide-y divide-border/40">
                    {searchSuggestions.map((st) => (
                      <Link
                        key={st.id}
                        to="/tool/$id"
                        params={{ id: st.id }}
                        onClick={() => setSearchFocused(false)}
                        className="flex items-center justify-between p-3 transition-colors hover:bg-primary/10 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              st.logoUrl ||
                              `https://api.dicebear.com/9.x/identicon/svg?seed=${st.name}`
                            }
                            alt={st.name}
                            className="size-9 rounded-lg border border-border bg-background object-contain p-1"
                          />
                          <div>
                            <div className="flex items-center gap-1.5 font-bold text-sm text-foreground">
                              {st.name}
                              {st.isVerified && <BadgeCheck className="size-3.5 text-primary" />}
                            </div>
                            <p className="line-clamp-1 text-xs text-muted-foreground">
                              {st.shortDescription}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-[10px] border-border bg-muted/50">
                          {st.category}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Sticky Filter Bar (Categories + Pricing) */}
      <div className="sticky top-16 z-30 border-b border-border bg-background/95 py-3.5 backdrop-blur-xl shadow-sm">
        <div className="shell flex flex-col gap-3">
          {/* Categories */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {CATEGORIES.map((chip) => {
              const active = chip === category;
              return (
                <button
                  key={chip}
                  onClick={() => setCategory(chip)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider transition-all hover:scale-[1.02] ${
                    active
                      ? "bg-primary text-black shadow-glow"
                      : "border border-border bg-card text-foreground hover:border-primary/50"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>

          {/* Pricing Filter Pills */}
          <div className="flex items-center justify-between border-t border-border/40 pt-2">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground pr-1">
                <Filter className="size-3 text-primary" /> Pricing:
              </span>
              {PRICING_TYPES.map((pt) => {
                const active = pt === pricingFilter;
                return (
                  <button
                    key={pt}
                    onClick={() => setPricingFilter(pt)}
                    className={`shrink-0 rounded-lg px-3 py-1 text-[11px] font-bold transition-all ${
                      active
                        ? "border border-primary/60 bg-primary/20 text-primary font-black"
                        : "border border-border/60 bg-card/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {pt}
                  </button>
                );
              })}
            </div>

            <Link
              to="/pricing"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-extrabold text-primary hover:underline"
            >
              Get Featured <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Top 10 Featured AI Tools Grid Section */}
      <section className="shell pt-10">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Badge className="border-primary/50 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 px-2.5 py-0.5 text-xs font-black uppercase text-primary">
                <Award className="size-3.5 text-primary" /> Sponsored Spots
              </Badge>
              <h2 className="text-2xl font-black text-foreground">Top 10 Featured AI Tools</h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Hand-picked and verified sponsored tools with fast-track indexing.
            </p>
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="gap-1.5 border-primary/50 text-xs text-primary font-bold"
          >
            <Link to="/pricing">
              <Zap className="size-3.5 fill-primary text-primary" />
              Claim Featured Slot
            </Link>
          </Button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {top10Featured.map((tool, idx) => (
            <ToolCard
              key={`featured-${tool.id}`}
              tool={{ ...tool, isFeatured: true }}
              index={idx}
            />
          ))}
        </div>
      </section>

      {/* Tool of the Week Spotlight + Newsletter Widget */}
      <section className="shell my-12 grid gap-6 md:grid-cols-12">
        {/* Spotlight Card */}
        {toolOfTheWeek && (
          <div className="relative overflow-hidden rounded-3xl border border-primary/60 bg-gradient-to-br from-card via-card/90 to-card/70 p-6 shadow-2xl md:col-span-7">
            <div className="flex items-center justify-between">
              <Badge className="gap-1.5 border-primary/50 bg-primary/10 px-3 py-1 text-xs font-black uppercase text-primary">
                <Sparkles className="size-3.5 text-primary animate-bounce" />
                Tool of the Week
              </Badge>
              <span className="text-xs font-bold text-muted-foreground">Editor's Pick</span>
            </div>

            <div className="mt-6 flex items-start gap-4">
              <img
                src={
                  toolOfTheWeek.logoUrl ||
                  `https://api.dicebear.com/9.x/identicon/svg?seed=${toolOfTheWeek.name}`
                }
                alt={toolOfTheWeek.name}
                className="size-16 rounded-2xl border border-border bg-background p-2 object-contain shadow-md"
              />
              <div>
                <h3 className="text-2xl font-extrabold text-foreground">{toolOfTheWeek.name}</h3>
                <p className="text-xs font-bold uppercase text-primary mt-0.5">
                  {toolOfTheWeek.category} • {toolOfTheWeek.pricing || "$29 / mo"}
                </p>
              </div>
            </div>

            <p className="mt-4 line-clamp-3 text-sm text-muted-foreground">
              {toolOfTheWeek.fullDescription || toolOfTheWeek.shortDescription}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button
                asChild
                className="gap-2 bg-primary font-bold text-primary-foreground shadow-glow"
              >
                <Link to="/tool/$id" params={{ id: toolOfTheWeek.id }}>
                  Explore Tool Page <ArrowRight className="size-4" />
                </Link>
              </Button>
              <a
                href={toolOfTheWeek.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-muted-foreground hover:text-foreground underline"
              >
                Visit Official Website
              </a>
            </div>
          </div>
        )}

        {/* Newsletter CTA Widget */}
        <div className="flex flex-col justify-between rounded-3xl border border-border bg-card/60 p-6 shadow-md md:col-span-5">
          <div>
            <div className="flex size-12 items-center justify-center rounded-2xl border border-primary/40 bg-primary/10 text-primary">
              <Mail className="size-6" />
            </div>
            <h3 className="mt-4 text-xl font-black text-foreground">AI Tools Digest</h3>
            <p className="mt-2 text-xs text-muted-foreground">
              Join 15,000+ AI founders and marketers. Get top 5 weekly curated tools delivered
              directly to your inbox every Monday.
            </p>
          </div>

          <form onSubmit={handleNewsletterSubmit} className="mt-6 space-y-3">
            {subscribed ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs font-bold text-emerald-400">
                <CheckCircle2 className="size-4 text-emerald-400" />
                You're subscribed! Check your inbox soon.
              </div>
            ) : (
              <>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full rounded-xl border border-border bg-input px-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
                <Button
                  type="submit"
                  className="w-full bg-primary font-bold text-primary-foreground"
                >
                  Subscribe Free
                </Button>
              </>
            )}
          </form>
        </div>
      </section>

      {/* Main Directory Grid */}
      <section className="shell pt-6">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-black text-foreground">
              {category === "All" ? "All AI & Software Directory" : category}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Showing {filteredTools.length} result{filteredTools.length === 1 ? "" : "s"}
            </p>
          </div>

          {/* Sorting Tabs */}
          <div className="flex items-center rounded-xl border border-border bg-card p-1">
            <button
              onClick={() => setSortBy("upvotes")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all ${
                sortBy === "upvotes"
                  ? "bg-primary text-black shadow-glow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <TrendingUp className="size-3.5" />
              Most Upvoted
            </button>

            <button
              onClick={() => setSortBy("newest")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all ${
                sortBy === "newest"
                  ? "bg-primary text-black shadow-glow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Clock className="size-3.5" />
              Newest
            </button>

            <button
              onClick={() => setSortBy("rating")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all ${
                sortBy === "rating"
                  ? "bg-primary text-black shadow-glow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Star className="size-3.5" />
              Top Rated
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl bg-card" />
            ))}
          </div>
        ) : filteredTools.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground">
            No tools matched "{query}". Try clearing your category or pricing filters.
          </div>
        ) : (
          <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {filteredTools.map((tool, i) => (
                <motion.div
                  key={tool.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <ToolCard tool={tool} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* Floating Compare Dock */}
      <CompareDock />
    </div>
  );
}
