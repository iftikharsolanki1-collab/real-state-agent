import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  BadgeCheck,
  Zap,
  Sparkles,
  Award,
  ArrowRight,
  Check,
  ShieldCheck,
  TrendingUp,
  Globe,
  Clock,
  Flame,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  getStoredTools,
  getFeaturedToolsCount,
  VERIFIED_UPGRADE_USD,
  FEATURED_SLOT_USD,
  ULTIMATE_PRO_USD,
} from "@/lib/directory";
import { CompareDock } from "@/components/CompareDock";
import { toast } from "sonner";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing & Featured Upgrades — Iqra Directory" },
      {
        name: "description",
        content:
          "Upgrade your AI tool listing with Verified Badges, Top 10 Featured Spots, and Newsletter Features on Iqra Directory.",
      },
    ],
  }),
  component: PricingPage,
});

function PricingPage() {
  const tools = getStoredTools();
  const currentFeaturedCount = getFeaturedToolsCount();
  const totalSlots = 10;
  const remainingSlots = Math.max(0, totalSlots - currentFeaturedCount);
  const isSoldOut = remainingSlots === 0;

  const [selectedToolId, setSelectedToolId] = useState(tools[0]?.id || "");
  const [selectedPackage, setSelectedPackage] = useState<"verified" | "featured" | "ultimate">(
    "featured",
  );
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCheckout = (planName: string, amount: number) => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      toast.success(
        `Success! Your application for "${planName}" ($${amount}) has been registered.`,
      );
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground">
      {/* Hero Header */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-card/90 via-background to-background py-16 text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 size-[42rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="shell relative max-w-4xl">
          <div className="rise-in inline-flex items-center gap-2 rounded-full border border-primary/40 bg-card px-4 py-1.5 text-xs font-black uppercase tracking-widest text-primary shadow-sm">
            <Zap className="size-3.5 text-primary fill-primary" />
            <span>High-Impact AI Promotion</span>
          </div>

          <h1 className="rise-in mt-6 text-4xl font-black tracking-tight text-foreground sm:text-6xl">
            Supercharge Your Reach & Claim <span className="text-primary">Top Rankings</span>
          </h1>

          <p className="rise-in mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Get your AI tool in front of 50,000+ monthly tech founders, marketers, and developers.
            Fast-track approval, build backlinks, and boost conversions.
          </p>

          {/* Live Inventory Banner */}
          <div className="rise-in mx-auto mt-8 inline-flex items-center gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-5 py-2.5 text-xs font-bold text-amber-300">
            <Flame className="size-4 text-amber-400 animate-pulse shrink-0" />
            <span>
              <strong>Top 10 Inventory Status:</strong>{" "}
              {isSoldOut ? (
                <span className="text-destructive font-black uppercase">ALL 10 SPOTS SOLD OUT</span>
              ) : (
                <span>
                  Only{" "}
                  <span className="text-amber-400 underline">
                    {remainingSlots} slot{remainingSlots === 1 ? "" : "s"} left
                  </span>{" "}
                  for Top 10 Featured Listing!
                </span>
              )}
            </span>
          </div>
        </div>
      </section>

      {/* Pricing Cards Grid */}
      <section className="shell pt-12">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Plan 1: Verified Badge */}
          <div className="rise-in flex flex-col justify-between rounded-3xl border border-border bg-card p-8 shadow-xl hover:border-primary/50 transition-all">
            <div>
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="border-border bg-muted/50 text-xs font-bold">
                  Trust & Security
                </Badge>
                <BadgeCheck className="size-6 text-primary" />
              </div>

              <h3 className="mt-4 text-2xl font-black text-foreground">Verified Badge</h3>
              <p className="mt-2 text-xs text-muted-foreground">
                Gain instant buyer trust with the blue/gold verified AI badge.
              </p>

              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-black text-foreground">${VERIFIED_UPGRADE_USD}</span>
                <span className="text-xs text-muted-foreground font-bold">/ one-time</span>
              </div>

              <ul className="mt-8 space-y-3.5 text-xs text-foreground font-medium">
                <li className="flex items-center gap-2.5">
                  <Check className="size-4 text-primary shrink-0" />
                  <span>Gold/Cyan "Verified AI Tool" Badge</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="size-4 text-primary shrink-0" />
                  <span>Anti-spam verification & security audit</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="size-4 text-primary shrink-0" />
                  <span>2x boost in directory search ranking algorithm</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="size-4 text-primary shrink-0" />
                  <span>Lifetime verified status</span>
                </li>
              </ul>
            </div>

            <Button
              onClick={() => handleCheckout("Verified Badge", VERIFIED_UPGRADE_USD)}
              disabled={isProcessing}
              variant="outline"
              className="mt-8 w-full border-primary/50 font-extrabold text-primary hover:bg-primary/10"
            >
              Get Verified Badge
            </Button>
          </div>

          {/* Plan 2: Top 10 Featured Spot */}
          <div className="rise-in relative flex flex-col justify-between rounded-3xl border-2 border-primary bg-gradient-to-b from-card via-card/90 to-card/70 p-8 shadow-2xl ring-2 ring-primary/30">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-[11px] font-black uppercase text-black shadow-glow">
              Most Popular
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Badge className="gap-1 border-primary/50 bg-primary/20 text-xs font-black uppercase text-primary">
                  <Sparkles className="size-3.5 text-primary" /> Sponsored Spot
                </Badge>
                <Award className="size-6 text-primary" />
              </div>

              <h3 className="mt-4 text-2xl font-black text-foreground">Top 10 Featured</h3>
              <p className="mt-2 text-xs text-muted-foreground">
                High-visibility hero grid placement on the directory homepage.
              </p>

              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-black text-foreground">${FEATURED_SLOT_USD}</span>
                <span className="text-xs text-muted-foreground font-bold">/ 1 Week</span>
              </div>

              <ul className="mt-8 space-y-3.5 text-xs text-foreground font-medium">
                <li className="flex items-center gap-2.5">
                  <Check className="size-4 text-primary shrink-0" />
                  <span>Guaranteed placement in Top 10 Featured Grid</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="size-4 text-primary shrink-0" />
                  <span>Cyan/purple custom gradient highlight border</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="size-4 text-primary shrink-0" />
                  <span>Dofollow SEO backlink for domain rating</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="size-4 text-primary shrink-0" />
                  <span>Live 24 hours approval fast-track</span>
                </li>
              </ul>
            </div>

            <Button
              onClick={() => handleCheckout("Top 10 Featured Spot", FEATURED_SLOT_USD)}
              disabled={isSoldOut || isProcessing}
              className={`mt-8 w-full font-black text-primary-foreground shadow-glow ${
                isSoldOut
                  ? "bg-muted text-muted-foreground cursor-not-allowed"
                  : "bg-primary hover:bg-primary/90"
              }`}
            >
              {isSoldOut ? "Sold Out (0 Slots Left)" : "Claim Featured Spot"}
            </Button>
          </div>

          {/* Plan 3: Ultimate Pro Combo */}
          <div className="rise-in flex flex-col justify-between rounded-3xl border border-border bg-card p-8 shadow-xl hover:border-primary/50 transition-all">
            <div>
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="border-border bg-muted/50 text-xs font-bold">
                  Maximum Exposure
                </Badge>
                <Zap className="size-6 text-primary fill-primary" />
              </div>

              <h3 className="mt-4 text-2xl font-black text-foreground">Ultimate Pro Combo</h3>
              <p className="mt-2 text-xs text-muted-foreground">
                Full 1-Month Featured Spot + Verified Badge + Weekly Newsletter Spotlight.
              </p>

              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-black text-foreground">${ULTIMATE_PRO_USD}</span>
                <span className="text-xs text-muted-foreground font-bold">/ 1 Month</span>
              </div>

              <ul className="mt-8 space-y-3.5 text-xs text-foreground font-medium">
                <li className="flex items-center gap-2.5">
                  <Check className="size-4 text-primary shrink-0" />
                  <span>
                    <strong>1 Full Month</strong> Top 10 Featured Grid spot
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="size-4 text-primary shrink-0" />
                  <span>Verified AI Tool Badge included free</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="size-4 text-primary shrink-0" />
                  <span>Dedicated Spotlight email feature to 15,000+ subscribers</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="size-4 text-primary shrink-0" />
                  <span>Custom Vendor Analytics Dashboard & click tracking</span>
                </li>
              </ul>
            </div>

            <Button
              onClick={() => handleCheckout("Ultimate Pro Combo", ULTIMATE_PRO_USD)}
              disabled={isProcessing}
              className="mt-8 w-full bg-primary font-black text-primary-foreground hover:bg-primary/90 shadow-glow"
            >
              Get Ultimate Combo
            </Button>
          </div>
        </div>
      </section>

      {/* Select Tool & Checkout Widget */}
      <section className="shell mt-16">
        <div className="rounded-3xl border border-border bg-card p-8 shadow-xl">
          <h2 className="text-2xl font-black text-foreground">Quick Tool Promotion Checkout</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Select an existing listed tool or enter your details to apply promotional upgrades.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase text-muted-foreground">
                Select Listed Tool
              </label>
              <select
                value={selectedToolId}
                onChange={(e) => setSelectedToolId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-input px-4 py-2.5 text-sm font-semibold text-foreground focus:border-primary focus:outline-none"
              >
                {tools.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-muted-foreground">
                Select Package
              </label>
              <select
                value={selectedPackage}
                onChange={(e) =>
                  setSelectedPackage(e.target.value as "verified" | "featured" | "ultimate")
                }
                className="mt-1.5 w-full rounded-xl border border-border bg-input px-4 py-2.5 text-sm font-semibold text-foreground focus:border-primary focus:outline-none"
              >
                <option value="verified">Verified Badge ($49)</option>
                <option value="featured">Top 10 Featured Spot ($79)</option>
                <option value="ultimate">Ultimate Pro Combo ($199)</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              onClick={() => {
                const amt =
                  selectedPackage === "verified" ? 49 : selectedPackage === "featured" ? 79 : 199;
                handleCheckout(selectedPackage.toUpperCase(), amt);
              }}
              disabled={isProcessing}
              size="lg"
              className="bg-primary font-black text-primary-foreground hover:bg-primary/90 shadow-glow"
            >
              Confirm Promotion Order
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="shell mt-16">
        <div className="text-center">
          <h2 className="text-3xl font-black text-foreground">Frequently Asked Questions</h2>
          <p className="mt-2 text-xs text-muted-foreground">
            Everything you need to know about promoting on Iqra Directory.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <HelpCircle className="size-4 text-primary" /> How fast will my tool go live?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Fast-Track and Express submissions are reviewed and published within 24 hours.
              Standard free submissions take 30 days due to high queue volume.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <HelpCircle className="size-4 text-primary" /> Is the backlink dofollow?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Yes, all Fast-Track, Featured, and Pro Combo listings receive high-authority dofollow
              SEO backlinks to boost your domain authority.
            </p>
          </div>
        </div>
      </section>

      <CompareDock />
    </div>
  );
}
