export const ADMIN_EMAIL = "tasters1b1@gmail.com";

export const CATEGORIES = [
  "All",
  "B2B Automation",
  "AI Media",
  "Marketing",
  "SEO",
  "Developer Tools",
  "Writing",
  "Coding",
  "Image",
  "Video",
  "Productivity",
] as const;

export const PRICING_TYPES = ["All Pricing", "Free", "Freemium", "Paid", "Open Source"] as const;

export type PricingType = "Free" | "Freemium" | "Paid" | "Open Source";

export const FAST_TRACK_AMOUNT_INR = 4000;
export const FAST_TRACK_AMOUNT_USD = 39;
export const VERIFIED_UPGRADE_USD = 49;
export const FEATURED_SLOT_USD = 79;
export const ULTIMATE_PRO_USD = 199;

export type ToolStatus = "pending" | "approved" | "rejected";

export type Tool = {
  id: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  pricingType: PricingType;
  websiteUrl: string;
  logoUrl: string;
  isVerified: boolean;
  isFeatured?: boolean;
  featuredUntil?: string;
  status: ToolStatus;
  upvotes: number;
  rating: number;
  reviewsCount: number;
  pros: string[];
  cons: string[];
  keyFeatures?: string[];
  screenshots?: string[];
  freeTierDetails?: string;
  paidTierDetails?: string;
  pricing?: string;
  monthlyCostEstimate?: number;
  manualHoursSaved?: number;
  audioBriefUrl?: string;
  submittedBy?: string | null;
  claimedBy?: string | null;
  impressionCount?: number;
  clickCount?: number;
  createdAt: string;
  // Aliases for DB compatibility
  short_description?: string;
  full_description?: string;
  website_url?: string;
  logo_url?: string;
  is_verified?: boolean;
  is_featured?: boolean;
  created_at?: string;
};

export function isAdminEmail(email?: string | null) {
  if (!email) return false;
  return email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export const SEED_TOOLS: Tool[] = [
  {
    id: "tool-1",
    name: "AutomaFlow AI",
    shortDescription:
      "Autonomous workflow automation platform for B2B sales and operational pipelines.",
    fullDescription:
      "AutomaFlow AI connects your entire tech stack with self-healing AI agents that trigger emails, update CRMs, summarize sales calls, and auto-dispatch lead sequences without code.",
    category: "B2B Automation",
    pricingType: "Freemium",
    websiteUrl: "https://example.com/automa-flow",
    logoUrl: "https://api.dicebear.com/9.x/identicon/svg?seed=AutomaFlow",
    isVerified: true,
    isFeatured: true,
    status: "approved",
    upvotes: 342,
    rating: 4.9,
    reviewsCount: 28,
    pricing: "$49 / mo",
    freeTierDetails: "100 automated workflow runs / month, 2 AI agents",
    paidTierDetails: "Unlimited agent executions, custom Webhooks, SOC-2 compliance",
    monthlyCostEstimate: 450,
    manualHoursSaved: 18,
    impressionCount: 1420,
    clickCount: 310,
    keyFeatures: [
      "Zero-code autonomous AI agent builder",
      "Real-time CRM record synchronization",
      "Self-healing webhook error detection",
      "Native integrations with Slack, HubSpot, and Salesforce",
    ],
    screenshots: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    ],
    pros: [
      "Native zero-code agent builder with 200+ integrations",
      "Real-time call transcription and automated CRM record updates",
      "Enterprise SOC-2 Type II compliant data security",
    ],
    cons: [
      "Requires initial setup time for custom webhooks",
      "Slight learning curve for complex multi-step branching logic",
    ],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: "tool-2",
    name: "PixelCraft Studio",
    shortDescription:
      "Generative AI suite for ultra-realistic product photography and 4K video ads.",
    fullDescription:
      "Replace expensive photoshoots with PixelCraft Studio. Upload raw product photos and render studio-grade studio lighting, 3D scenes, and viral video commercials in seconds.",
    category: "AI Media",
    pricingType: "Freemium",
    websiteUrl: "https://example.com/pixelcraft",
    logoUrl: "https://api.dicebear.com/9.x/identicon/svg?seed=PixelCraft",
    isVerified: true,
    isFeatured: true,
    status: "approved",
    upvotes: 289,
    rating: 4.8,
    reviewsCount: 19,
    pricing: "$29 / mo",
    freeTierDetails: "5 free 1080p renders / month with watermark",
    paidTierDetails: "4K unwatermarked renders, 3D studio light studio controls",
    monthlyCostEstimate: 800,
    manualHoursSaved: 25,
    impressionCount: 1180,
    clickCount: 245,
    keyFeatures: [
      "Photorealistic shadow & lighting engine",
      "TikTok & Reel commercial video generator",
      "1-click background swapping with brand palette lock",
    ],
    screenshots: [
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    ],
    pros: [
      "Photorealistic shadow & lighting engine",
      "Export 4K video ads tuned for TikTok and Instagram reels",
      "1-click background swapping with brand-matching palettes",
    ],
    cons: [
      "High GPU rendering queue during peak global hours",
      "Limited export formats on the free preview plan",
    ],
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: "tool-3",
    name: "GrowthPulse AI",
    shortDescription:
      "AI campaign optimizer and multi-channel copy generator for high-ROI marketing.",
    fullDescription:
      "GrowthPulse AI continuously audits your ad spend on Meta, Google, and LinkedIn. It dynamically generates high-converting ad copy, landing page headlines, and email sequences.",
    category: "Marketing",
    pricingType: "Paid",
    websiteUrl: "https://example.com/growthpulse",
    logoUrl: "https://api.dicebear.com/9.x/identicon/svg?seed=GrowthPulse",
    isVerified: false,
    isFeatured: true,
    status: "approved",
    upvotes: 195,
    rating: 4.7,
    reviewsCount: 14,
    pricing: "$39 / mo",
    freeTierDetails: "7-day full access trial",
    paidTierDetails: "Unlimited ad generation, predictive scoring, CRM webhook sync",
    monthlyCostEstimate: 600,
    manualHoursSaved: 15,
    impressionCount: 890,
    clickCount: 180,
    keyFeatures: [
      "Predictive conversion score algorithm",
      "A/B multi-variant ad copy batch creation",
      "Direct Shopify and Meta Ads API sync",
    ],
    pros: [
      "Predictive ad performance scoring before launching",
      "A/B test 50+ copy variations with automated budget reallocation",
      "Direct integration with Shopify and HubSpot",
    ],
    cons: [
      "Requires minimum $500/mo ad spend for optimal AI predictions",
      "Copy suggestions require occasional brand tone tuning",
    ],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "tool-4",
    name: "RankApex Pro",
    shortDescription:
      "Predictive SEO intelligence platform and automated semantic content architect.",
    fullDescription:
      "Outrank competitors with RankApex Pro. It reverse-engineers search engine algorithms, identifies missing keyword clusters, and generates deeply researched long-form articles.",
    category: "SEO",
    pricingType: "Paid",
    websiteUrl: "https://example.com/rankapex",
    logoUrl: "https://api.dicebear.com/9.x/identicon/svg?seed=RankApex",
    isVerified: true,
    isFeatured: true,
    status: "approved",
    upvotes: 412,
    rating: 4.95,
    reviewsCount: 35,
    pricing: "$59 / mo",
    freeTierDetails: "3 keyword gap audits",
    paidTierDetails: "Full domain crawling, automated internal linking, schema generation",
    monthlyCostEstimate: 1200,
    manualHoursSaved: 30,
    impressionCount: 2300,
    clickCount: 520,
    keyFeatures: [
      "Live search intent analysis & SERP gap mapping",
      "Automated JSON-LD schema builder",
      "Internal link structure optimizer",
    ],
    pros: [
      "Live search intent analysis and competitor gap mapping",
      "Automated internal linking architecture recommendations",
      "Generates schema markup and snippet-optimized headers",
    ],
    cons: [
      "Comprehensive reporting dashboard can feel overwhelming for beginners",
      "Keyword difficulty scores update once every 24 hours",
    ],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "tool-5",
    name: "DevPulse Code AI",
    shortDescription: "AI pairing assistant, automated code auditor, and documentation generator.",
    fullDescription:
      "DevPulse Code AI embeds directly into VS Code and GitHub to auto-generate unit tests, audit security vulnerabilities, refactor legacy code, and write docstrings in real time.",
    category: "Developer Tools",
    pricingType: "Open Source",
    websiteUrl: "https://example.com/devpulse",
    logoUrl: "https://api.dicebear.com/9.x/identicon/svg?seed=DevPulse",
    isVerified: true,
    isFeatured: false,
    status: "approved",
    upvotes: 520,
    rating: 4.9,
    reviewsCount: 42,
    pricing: "Free / Open Source",
    freeTierDetails: "100% Free for open source repos & local IDE extensions",
    paidTierDetails: "Enterprise team security policies & self-hosted option ($19/user/mo)",
    monthlyCostEstimate: 350,
    manualHoursSaved: 12,
    impressionCount: 3100,
    clickCount: 780,
    keyFeatures: [
      "Zero-latency inline code autocompletion",
      "Automated GitHub pull request reviewer",
      "Security vulnerability scanner for 35+ languages",
    ],
    pros: [
      "Zero-latency inline code completions",
      "Automated pull request code review summaries",
      "Supports 35+ programming languages and frameworks",
    ],
    cons: [
      "Requires IDE plugin installation",
      "Infrequent false positives in static vulnerability scans",
    ],
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: "tool-6",
    name: "OmniLead Agent",
    shortDescription: "Conversational B2B lead enrichment and automated cold outreach copilot.",
    fullDescription:
      "OmniLead Agent scans LinkedIn, Apollo, and company websites to find verified decision-maker emails, enriches profiles with intent signals, and drafts personalized emails.",
    category: "B2B Automation",
    pricingType: "Freemium",
    websiteUrl: "https://example.com/omnilead",
    logoUrl: "https://api.dicebear.com/9.x/identicon/svg?seed=OmniLead",
    isVerified: false,
    isFeatured: false,
    status: "approved",
    upvotes: 168,
    rating: 4.6,
    reviewsCount: 11,
    pricing: "$69 / mo",
    freeTierDetails: "25 email lookup credits / month",
    paidTierDetails: "1,000 verified credits, automated warm-up, CRM sync",
    monthlyCostEstimate: 750,
    manualHoursSaved: 22,
    impressionCount: 640,
    clickCount: 110,
    keyFeatures: [
      "Real-time corporate email validation",
      "Warm-up sequence engine for secondary domains",
      "Salesforce & Pipedrive two-way sync",
    ],
    pros: [
      "99.4% verified business email accuracy rate",
      "Automated warm-up for secondary sending domains",
      "Built-in CRM sync for Salesforce and Pipedrive",
    ],
    cons: [
      "Strict monthly lead lookup quotas on base plan",
      "Requires setup of custom DNS SPF/DKIM records",
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: "tool-7",
    name: "ScriptGenie Writer",
    shortDescription:
      "AI writing assistant for blog posts, email newsletters, and long-form ebooks.",
    fullDescription:
      "Draft high-engagement content 10x faster. ScriptGenie generates well-structured articles with citations, brand voice customization, and instant plagiarism checks.",
    category: "Writing",
    pricingType: "Freemium",
    websiteUrl: "https://example.com/scriptgenie",
    logoUrl: "https://api.dicebear.com/9.x/identicon/svg?seed=ScriptGenie",
    isVerified: true,
    isFeatured: true,
    status: "approved",
    upvotes: 210,
    rating: 4.75,
    reviewsCount: 16,
    pricing: "$15 / mo",
    freeTierDetails: "2,000 words / month free",
    paidTierDetails: "Unlimited words, 50+ templates, brand voice customization",
    monthlyCostEstimate: 200,
    manualHoursSaved: 10,
    impressionCount: 950,
    clickCount: 220,
    keyFeatures: [
      "Brand voice tone cloning",
      "Plagiarism & AI detection bypass checker",
      "WordPress & Ghost direct publishing plugin",
    ],
    pros: [
      "Extremely intuitive clean writing interface",
      "One-click multi-language translation in 30+ languages",
    ],
    cons: ["Free word tier runs out quickly for heavy bloggers"],
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
  {
    id: "tool-8",
    name: "CodePulse Refactor",
    shortDescription: "AI code refactoring engine and legacy code migration assistant.",
    fullDescription:
      "Modernize legacy codebases automatically. CodePulse converts old jQuery/PHP or Cobol into clean React, Node, or Go while maintaining 100% test coverage.",
    category: "Coding",
    pricingType: "Freemium",
    websiteUrl: "https://example.com/codepulse",
    logoUrl: "https://api.dicebear.com/9.x/identicon/svg?seed=CodePulse",
    isVerified: true,
    isFeatured: false,
    status: "approved",
    upvotes: 315,
    rating: 4.85,
    reviewsCount: 22,
    pricing: "$35 / mo",
    freeTierDetails: "500 lines of code refactored / month",
    paidTierDetails: "Unlimited code migration, custom linting rules",
    monthlyCostEstimate: 900,
    manualHoursSaved: 35,
    impressionCount: 1400,
    clickCount: 380,
    keyFeatures: [
      "Automatic test suit generation for migrated code",
      "AST-based code transformation pipeline",
    ],
    pros: ["Preserves comments and logic flow accurately", "Reduces technical debt significantly"],
    cons: ["Complex custom frameworks need manual rule definitions"],
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    id: "tool-9",
    name: "FocusFlow AI",
    shortDescription: "Smart workspace productivity assistant and automated schedule defender.",
    fullDescription:
      "Block distractions, automate calendar slotting, and summarize meeting action items automatically with FocusFlow AI's desktop widget.",
    category: "Productivity",
    pricingType: "Free",
    websiteUrl: "https://example.com/focusflow",
    logoUrl: "https://api.dicebear.com/9.x/identicon/svg?seed=FocusFlow",
    isVerified: true,
    isFeatured: true,
    status: "approved",
    upvotes: 430,
    rating: 4.9,
    reviewsCount: 38,
    pricing: "Free",
    freeTierDetails: "100% free core features for individual users",
    paidTierDetails: "Team analytics & enterprise calendar sync available for $9/mo",
    monthlyCostEstimate: 150,
    manualHoursSaved: 8,
    impressionCount: 2100,
    clickCount: 620,
    keyFeatures: ["AI calendar smart scheduling", "Context-aware notification silencing"],
    pros: ["Beautiful distraction-free dark UI", "Syncs across iOS, Mac, Windows, and Android"],
    cons: ["Requires calendar permissions"],
    createdAt: new Date(Date.now() - 86400000 * 8).toISOString(),
  },
  {
    id: "tool-10",
    name: "CineVision AI",
    shortDescription: "Generative video editor and automated clip repurposing engine.",
    fullDescription:
      "Turn 1-hour podcasts or webinars into 10 viral viral clips with auto-captions, dynamic zoom effects, and speaker tracking in seconds.",
    category: "Video",
    pricingType: "Freemium",
    websiteUrl: "https://example.com/cinevision",
    logoUrl: "https://api.dicebear.com/9.x/identicon/svg?seed=CineVision",
    isVerified: true,
    isFeatured: true,
    status: "approved",
    upvotes: 380,
    rating: 4.88,
    reviewsCount: 29,
    pricing: "$24 / mo",
    freeTierDetails: "15 minutes of video processing per month",
    paidTierDetails: "10 hours video processing, 4K export, custom brand kit",
    monthlyCostEstimate: 500,
    manualHoursSaved: 20,
    impressionCount: 1800,
    clickCount: 460,
    keyFeatures: [
      "Auto-detects high-emotion viral moments",
      "Dynamic multi-language subtitles with animated highlight words",
    ],
    pros: [
      "Saves hours of video editing time",
      "Export directly to YouTube Shorts, TikTok, and Reels",
    ],
    cons: ["Processing long 4K files can take up to 3 minutes"],
    createdAt: new Date(Date.now() - 86400000 * 9).toISOString(),
  },
];

export function getStoredTools(): Tool[] {
  if (typeof window === "undefined") return SEED_TOOLS;
  try {
    const raw = localStorage.getItem("iqra_stored_tools");
    if (!raw) {
      localStorage.setItem("iqra_stored_tools", JSON.stringify(SEED_TOOLS));
      return SEED_TOOLS;
    }
    const parsed = JSON.parse(raw) as Tool[];
    return parsed.length > 0 ? parsed : SEED_TOOLS;
  } catch {
    return SEED_TOOLS;
  }
}

export function saveToolsToStorage(tools: Tool[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("iqra_stored_tools", JSON.stringify(tools));
  window.dispatchEvent(new Event("iqra-tools-updated"));
}

export function addToolToStorage(
  newTool: Omit<Tool, "id" | "createdAt" | "upvotes" | "rating" | "reviewsCount"> & { id?: string },
) {
  const current = getStoredTools();
  const tool: Tool = {
    ...newTool,
    id: newTool.id || `tool-${Date.now()}`,
    upvotes: 0,
    rating: 5.0,
    reviewsCount: 0,
    pricingType: newTool.pricingType || "Freemium",
    createdAt: new Date().toISOString(),
    short_description: newTool.shortDescription,
    full_description: newTool.fullDescription,
    website_url: newTool.websiteUrl,
    logo_url: newTool.logoUrl,
    is_verified: newTool.isVerified,
    is_featured: newTool.isFeatured,
  };
  const updated = [tool, ...current];
  saveToolsToStorage(updated);
  return tool;
}

export function incrementToolUpvote(toolId: string): number {
  const tools = getStoredTools();
  let newCount = 0;
  const updated = tools.map((t) => {
    if (t.id === toolId) {
      newCount = (t.upvotes || 0) + 1;
      return { ...t, upvotes: newCount };
    }
    return t;
  });
  saveToolsToStorage(updated);
  return newCount;
}

export function recordToolClick(toolId: string): void {
  const tools = getStoredTools();
  const updated = tools.map((t) => {
    if (t.id === toolId) {
      return { ...t, clickCount: (t.clickCount || 0) + 1 };
    }
    return t;
  });
  saveToolsToStorage(updated);
}

export function recordToolImpression(toolId: string): void {
  if (typeof window === "undefined") return;
  const tools = getStoredTools();
  const updated = tools.map((t) => {
    if (t.id === toolId) {
      return { ...t, impressionCount: (t.impressionCount || 0) + 1 };
    }
    return t;
  });
  localStorage.setItem("iqra_stored_tools", JSON.stringify(updated));
}

export function getFeaturedToolsCount(): number {
  const tools = getStoredTools();
  return tools.filter((t) => (t.isFeatured || t.is_featured) && t.status === "approved").length;
}

export function claimListing(toolId: string, userEmail: string): boolean {
  const tools = getStoredTools();
  let found = false;
  const updated = tools.map((t) => {
    if (t.id === toolId) {
      found = true;
      return { ...t, claimedBy: userEmail, submittedBy: userEmail };
    }
    return t;
  });
  if (found) {
    saveToolsToStorage(updated);
  }
  return found;
}
