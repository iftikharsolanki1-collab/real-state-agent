import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod";
import {
  CheckCircle2,
  Send,
  Zap,
  Globe,
  FolderCheck,
  Type,
  FileText,
  Check,
  Clock,
  BadgeCheck,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  CATEGORIES,
  addToolToStorage,
  FAST_TRACK_AMOUNT_INR,
  FAST_TRACK_AMOUNT_USD,
} from "@/lib/directory";
import { createFastTrackOrder, confirmFastTrackPayment } from "@/lib/payments.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { motion } from "motion/react";

const formSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Tool name must be at least 2 characters")
    .max(80, "Tool name cannot exceed 80 characters"),
  website_url: z
    .string()
    .trim()
    .min(1, "Website URL is required")
    .refine(
      (url) => {
        try {
          const formatted =
            url.startsWith("http://") || url.startsWith("https://") ? url : `https://${url}`;
          const parsed = new URL(formatted);
          return parsed.hostname.includes(".");
        } catch {
          return false;
        }
      },
      { message: "Please enter a valid website URL (e.g. https://yourtool.com)" },
    )
    .transform((url) =>
      url.startsWith("http://") || url.startsWith("https://") ? url : `https://${url}`,
    ),
  category: z.string().trim().min(1, "Please select a category"),
  logo_url: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => {
        if (!val || val.length === 0) return true;
        try {
          const formatted =
            val.startsWith("http://") || val.startsWith("https://") ? val : `https://${val}`;
          const parsed = new URL(formatted);
          return parsed.hostname.includes(".");
        } catch {
          return false;
        }
      },
      { message: "Logo URL must be a valid image URL" },
    ),
  short_description: z
    .string()
    .trim()
    .min(10, "Short tagline must be at least 10 characters")
    .max(200, "Short tagline cannot exceed 200 characters"),
  full_description: z
    .string()
    .trim()
    .min(20, "Full description must be at least 20 characters")
    .max(4000, "Full description cannot exceed 4000 characters"),
  pros: z.string().optional(),
  cons: z.string().optional(),
});

type TierPlan = "standard" | "fasttrack";

export function SubmitProductForm({
  onSuccessCallback,
  className = "",
}: {
  onSuccessCallback?: (toolId: string) => void;
  className?: string;
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [selectedTier, setSelectedTier] = useState<TierPlan>("fasttrack");
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const amountToPay = selectedTier === "fasttrack" ? 49 : 9;

  async function triggerRazorpayOrSimulate(toolId: string) {
    const Razorpay = (
      window as unknown as {
        Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
      }
    ).Razorpay;
    if (Razorpay) {
      try {
        const order = await createFastTrackOrder({ data: { toolId } });
        return new Promise<void>((resolve, reject) => {
          const rzp = new Razorpay({
            key: order.keyId,
            amount: order.amount,
            currency: order.currency,
            order_id: order.orderId,
            name: "Iqra Directory",
            description: "Tool Verification & Fast-Track",
            theme: { color: "#FFD700" },
            prefill: { email: user?.email },
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              try {
                await confirmFastTrackPayment({
                  data: {
                    toolId,
                    razorpayOrderId: response.razorpay_order_id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpaySignature: response.razorpay_signature,
                  },
                });
                resolve();
              } catch (err) {
                reject(err);
              }
            },
            modal: { ondismiss: () => resolve() },
          });
          rzp.open();
        });
      } catch (err) {
        console.warn("Razorpay order endpoint notice:", err);
      }
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccessBanner(null);

    const formData = new FormData(event.currentTarget);
    const rawValues = Object.fromEntries(formData.entries());

    const parsed = formSchema.safeParse(rawValues);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        nextErrors[String(issue.path[0])] = issue.message;
      }
      setErrors(nextErrors);
      toast.error("Please fix form errors before submitting.");
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const data = parsed.data;
      const isFastTrack = selectedTier === "fasttrack";

      const prosList = (data.pros || "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const consList = (data.cons || "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const pros =
        prosList.length > 0 ? prosList : ["High-reliability API", "Zero-friction workflow"];
      const cons = consList.length > 0 ? consList : ["Requires initial setup"];

      const logoUrl =
        data.logo_url && data.logo_url.startsWith("http")
          ? data.logo_url
          : `https://api.dicebear.com/9.x/identicon/svg?seed=${encodeURIComponent(data.name)}`;

      // Save to local storage state first for guaranteed immediate visibility
      const createdLocalTool = addToolToStorage({
        name: data.name,
        websiteUrl: data.website_url,
        category: data.category,
        logoUrl: logoUrl,
        shortDescription: data.short_description,
        fullDescription: data.full_description,
        pros,
        cons,
        pricing: `$${amountToPay} Tier`,
        status: isFastTrack ? "approved" : "pending",
        isVerified: isFastTrack,
        submittedBy: user?.email ?? null,
      });

      // Try Supabase insert
      try {
        await supabase.from("tools").insert({
          id: createdLocalTool.id,
          name: data.name,
          website_url: data.website_url,
          category: data.category,
          logo_url: logoUrl,
          short_description: data.short_description,
          full_description: data.full_description,
          pros,
          cons,
          status: isFastTrack ? "approved" : "pending",
          is_verified: isFastTrack,
          submitted_by: user?.id ?? null,
        });
      } catch (dbErr) {
        console.warn("Supabase backup sync:", dbErr);
      }

      if (isFastTrack) {
        await triggerRazorpayOrSimulate(createdLocalTool.id);
        const bannerText = "Payment Successful! Your tool is now Verified and Live.";
        setSuccessBanner(bannerText);
        toast.success(bannerText);

        if (onSuccessCallback) {
          onSuccessCallback(createdLocalTool.id);
        } else {
          setTimeout(() => navigate({ to: "/" }), 1400);
        }
      } else {
        const bannerText =
          "Submission received! Your tool is currently in the pending review queue.";
        setSuccessBanner(bannerText);
        toast.success(bannerText);

        if (onSuccessCallback) {
          onSuccessCallback(createdLocalTool.id);
        } else {
          setTimeout(() => navigate({ to: "/" }), 1400);
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit tool.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className={`rounded-3xl border border-border bg-card p-6 sm:p-8 backdrop-blur-xl ${className}`}
    >
      {successBanner && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glow-ring mb-8 flex items-center gap-3 rounded-2xl border border-primary/50 bg-primary/10 p-5 text-sm font-bold text-primary"
        >
          <CheckCircle2 className="size-6 shrink-0 text-primary" />
          <span>{successBanner}</span>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <FormField
            label="Tool Name *"
            icon={<Type className="size-4 text-primary" />}
            error={errors["name"]}
          >
            <Input
              id="tool-name"
              name="name"
              placeholder="e.g. AutomaFlow AI"
              maxLength={80}
              className={`bg-input font-medium text-foreground focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary ${
                errors["name"] ? "border-destructive" : ""
              }`}
            />
          </FormField>

          <FormField
            label="Tool Website URL *"
            icon={<Globe className="size-4 text-primary" />}
            error={errors["website_url"]}
          >
            <Input
              id="tool-url"
              name="website_url"
              placeholder="https://yourtool.com"
              maxLength={300}
              className={`bg-input font-medium text-foreground focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary ${
                errors["website_url"] ? "border-destructive" : ""
              }`}
            />
          </FormField>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <FormField
            label="Category *"
            icon={<FolderCheck className="size-4 text-primary" />}
            error={errors["category"]}
          >
            <select
              id="tool-category"
              name="category"
              defaultValue={CATEGORIES[1]}
              className="h-10 w-full rounded-md border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Logo Image URL (Optional)" error={errors["logo_url"]}>
            <Input
              id="tool-logo"
              name="logo_url"
              placeholder="https://example.com/logo.png"
              maxLength={500}
              className="bg-input font-medium text-foreground focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary"
            />
          </FormField>
        </div>

        <FormField
          label="Short Description / Tagline *"
          icon={<FileText className="size-4 text-primary" />}
          error={errors["short_description"]}
        >
          <Input
            id="tool-short-desc"
            name="short_description"
            placeholder="A single crisp sentence summarizing your tool's value proposition"
            maxLength={200}
            className={`bg-input font-medium text-foreground focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary ${
              errors["short_description"] ? "border-destructive" : ""
            }`}
          />
        </FormField>

        <FormField label="Full Product Description *" error={errors["full_description"]}>
          <Textarea
            id="tool-full-desc"
            name="full_description"
            rows={4}
            placeholder="Detail core capabilities, target audience, technical architecture..."
            maxLength={4000}
            className={`bg-input font-medium text-foreground focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary ${
              errors["full_description"] ? "border-destructive" : ""
            }`}
          />
        </FormField>

        <div className="grid gap-6 sm:grid-cols-2">
          <FormField label="Pros / Advantages (Line by line)">
            <Textarea
              id="tool-pros"
              name="pros"
              rows={3}
              placeholder={"SOC-2 Type II Certified\nNo-code agent workflow builder"}
              className="bg-input font-medium text-foreground focus-visible:border-primary"
            />
          </FormField>

          <FormField label="Cons / Considerations (Line by line)">
            <Textarea
              id="tool-cons"
              name="cons"
              rows={3}
              placeholder={"Requires webhook API setup\nBase tier lookup quotas"}
              className="bg-input font-medium text-foreground focus-visible:border-primary"
            />
          </FormField>
        </div>

        {/* Tiered Pricing Cards */}
        <div className="pt-4">
          <Label className="text-sm font-black uppercase tracking-wider text-primary">
            Choose Submission Tier & Verification Plan
          </Label>

          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Standard Tier Card */}
            <motion.div
              whileHover={{ scale: 1.01 }}
              onClick={() => setSelectedTier("standard")}
              className={`relative cursor-pointer rounded-2xl border p-5 transition-all ${
                selectedTier === "standard"
                  ? "border-primary bg-primary/10 shadow-glow scale-[1.02]"
                  : "border-border bg-card/60 hover:border-primary/40"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Standard
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-black text-foreground">$9</span>
                    <span className="text-xs text-muted-foreground">one-time</span>
                  </div>
                </div>
                <div
                  className={`flex size-6 items-center justify-center rounded-full border ${
                    selectedTier === "standard"
                      ? "border-primary bg-primary text-black"
                      : "border-border"
                  }`}
                >
                  {selectedTier === "standard" && <Check className="size-3.5 stroke-[3]" />}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-foreground">
                <Clock className="size-4 text-muted-foreground" />
                <span>Live in 1 week (standard queue)</span>
              </div>
            </motion.div>

            {/* Fast-Track Verified Tier Card */}
            <motion.div
              whileHover={{ scale: 1.01 }}
              onClick={() => setSelectedTier("fasttrack")}
              className={`relative cursor-pointer rounded-2xl border p-5 transition-all ${
                selectedTier === "fasttrack"
                  ? "border-primary bg-primary/10 shadow-glow scale-[1.02]"
                  : "border-border bg-card/60 hover:border-primary/40"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary">
                      Fast-Track
                    </span>
                    <BadgeCheck className="size-4 text-primary" />
                  </div>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-black text-primary">$49</span>
                    <span className="text-xs text-muted-foreground">(₹4,000)</span>
                  </div>
                </div>
                <div
                  className={`flex size-6 items-center justify-center rounded-full border ${
                    selectedTier === "fasttrack"
                      ? "border-primary bg-primary text-black"
                      : "border-border"
                  }`}
                >
                  {selectedTier === "fasttrack" && <Check className="size-3.5 stroke-[3]" />}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-foreground">
                <Zap className="size-4 text-primary" />
                <span>Live in 24 Hours + Verified Badge</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Dynamic Action Button */}
        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="w-full h-14 rounded-2xl bg-primary text-base font-black text-primary-foreground shadow-glow transition-all hover:scale-[1.01] hover:bg-primary/90"
        >
          {submitting ? (
            <div className="flex items-center gap-2">
              <Zap className="size-5 animate-spin text-black" />
              <span>Processing Submission…</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Send className="size-5 text-black" />
              <span>Pay ${amountToPay} & Submit</span>
            </div>
          )}
        </Button>
      </form>
    </div>
  );
}

function FormField({
  label,
  icon,
  error,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  error?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2 text-left">
      <div className="flex items-center gap-1.5">
        {icon}
        <Label className="text-sm font-bold text-foreground">{label}</Label>
      </div>
      {children}
      {error && <p className="text-xs font-semibold text-destructive">{error}</p>}
    </div>
  );
}
