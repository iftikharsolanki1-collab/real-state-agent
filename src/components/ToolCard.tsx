import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { BadgeCheck, ArrowUpRight, Scale, Check, ThumbsUp, Star, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SaveButton } from "@/components/SaveButton";
import { incrementToolUpvote, recordToolClick, type Tool } from "@/lib/directory";
import { useCompareStore } from "@/hooks/useCompareStore";
import { motion } from "motion/react";
import { toast } from "sonner";

export function ToolCard({ tool, index = 0 }: { tool: Tool; index?: number }) {
  const { compareIds, toggleTool } = useCompareStore();
  const isCompared = compareIds.includes(tool.id);

  const isVerified = tool.isVerified ?? tool.is_verified ?? false;
  const isFeatured = tool.isFeatured ?? tool.is_featured ?? false;
  const logoUrl =
    tool.logoUrl ||
    tool.logo_url ||
    `https://api.dicebear.com/9.x/identicon/svg?seed=${encodeURIComponent(tool.name)}`;
  const shortDescription = tool.shortDescription || tool.short_description || "";
  const websiteUrl = tool.websiteUrl || tool.website_url || "#";
  const pricing = tool.pricing || "$29 / mo";
  const pricingType = tool.pricingType || "Freemium";

  const [upvotes, setUpvotes] = useState(tool.upvotes || 0);
  const [hasUpvoted, setHasUpvoted] = useState(false);

  const handleUpvote = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (hasUpvoted) {
      toast.info("You already upvoted this tool.");
      return;
    }
    const newCount = incrementToolUpvote(tool.id);
    setUpvotes(newCount);
    setHasUpvoted(true);
    toast.success(`Upvoted ${tool.name}!`);
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const success = toggleTool(tool.id);
    if (success && !isCompared) {
      toast.success(`Added ${tool.name} to compare dock`);
    } else if (!success && !isCompared) {
      toast.error("Comparison limit reached (max 3 tools)");
    }
  };

  const handleOutboundClick = () => {
    recordToolClick(tool.id);
  };

  return (
    <article
      className={`rise-in lift group relative flex flex-col justify-between rounded-2xl border p-5 transition-all ${
        isFeatured
          ? "border-primary/60 bg-gradient-to-b from-card via-card/90 to-card shadow-glow shadow-primary/10 ring-1 ring-primary/40"
          : isVerified
            ? "border-primary/30 bg-card shimmer"
            : "border-border bg-card hover:border-primary/40"
      }`}
      style={{ animationDelay: `${Math.min(index, 12) * 60}ms` }}
    >
      <div>
        {/* Top Badges Header */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {isFeatured && (
              <Badge className="gap-1 border-primary/50 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 px-2 py-0.5 text-[10px] font-black uppercase text-primary shadow-sm">
                <Sparkles className="size-3 text-primary animate-pulse" />
                Featured
              </Badge>
            )}
            <Badge
              variant="outline"
              className="border-border bg-muted/60 text-[10px] font-bold text-muted-foreground"
            >
              {pricingType}
            </Badge>
          </div>

          <div className="flex items-center gap-1">
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={handleCompareClick}
              title={isCompared ? "Remove from Compare" : "Add to Compare"}
              className={`flex size-7 items-center justify-center rounded-lg border transition-all ${
                isCompared
                  ? "border-primary bg-primary text-black shadow-glow"
                  : "border-border bg-elevated text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {isCompared ? (
                <Check className="size-3.5 stroke-[3]" />
              ) : (
                <Scale className="size-3.5" />
              )}
            </motion.button>
            <SaveButton toolId={tool.id} />
          </div>
        </div>

        {/* Main Content */}
        <div className="flex items-start gap-3">
          <img
            src={logoUrl}
            alt={`${tool.name} logo`}
            loading="lazy"
            className="size-12 shrink-0 rounded-xl border border-border bg-elevated object-contain p-1.5 shadow-sm"
          />

          <div className="min-w-0 flex-1">
            <h3 className="flex items-center gap-1.5 truncate text-base font-bold text-foreground group-hover:text-primary transition-colors">
              <Link to="/tool/$id" params={{ id: tool.id }}>
                {tool.name}
              </Link>
              {isVerified && (
                <BadgeCheck
                  className="size-4 shrink-0 text-primary"
                  aria-label="Verified AI Tool"
                  title="Verified AI Tool"
                />
              )}
            </h3>

            <div className="mt-0.5 flex items-center gap-2 text-[11px]">
              <span className="font-extrabold uppercase tracking-wider text-primary">
                {tool.category}
              </span>
              {tool.rating ? (
                <span className="flex items-center gap-0.5 font-bold text-amber-400">
                  <Star className="size-3 fill-amber-400 stroke-amber-400" />
                  {tool.rating.toFixed(1)}
                  {tool.reviewsCount ? (
                    <span className="text-[10px] text-muted-foreground">({tool.reviewsCount})</span>
                  ) : null}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <p className="mt-3.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {shortDescription}
        </p>
      </div>

      {/* Footer Controls */}
      <div className="mt-5 border-t border-border/60 pt-3">
        <div className="flex items-center justify-between gap-2">
          {/* Upvote Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleUpvote}
            className={`h-8 gap-1.5 px-2.5 text-xs font-bold transition-all ${
              hasUpvoted
                ? "border-primary/60 bg-primary/20 text-primary"
                : "border-border bg-card/60 text-muted-foreground hover:border-primary/50 hover:text-foreground"
            }`}
          >
            <ThumbsUp className="size-3.5 text-primary" />
            <span>{upvotes}</span>
          </Button>

          <div className="flex items-center gap-1.5">
            <Button
              asChild
              size="sm"
              variant="ghost"
              onClick={handleOutboundClick}
              className="h-8 text-xs text-muted-foreground hover:text-foreground"
            >
              <a href={websiteUrl} target="_blank" rel="noreferrer noopener">
                Visit
              </a>
            </Button>
            <Button
              asChild
              size="sm"
              className="h-8 bg-primary font-extrabold text-xs text-primary-foreground hover:bg-primary/90 shadow-glow"
            >
              <Link to="/tool/$id" params={{ id: tool.id }}>
                View <ArrowUpRight className="size-3.5 ml-0.5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
