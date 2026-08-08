import { useState } from "react";
import { Sparkles, ArrowRight, CheckCircle2, Bot, Scale, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getStoredTools, type Tool } from "@/lib/directory";
import { useCompareStore } from "@/hooks/useCompareStore";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";

export function AiTechStackBuilder() {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [recommendedTools, setRecommendedTools] = useState<Tool[] | null>(null);
  const { addTool } = useCompareStore();

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      toast.error("Please enter a business problem or tech goal!");
      return;
    }

    setIsGenerating(true);
    setRecommendedTools(null);

    // Simulate AI analysis delay
    setTimeout(() => {
      const allTools = getStoredTools();
      const p = prompt.toLowerCase();
      let matched = allTools.filter(
        (t) =>
          t.name.toLowerCase().includes(p) ||
          t.category.toLowerCase().includes(p) ||
          t.shortDescription.toLowerCase().includes(p),
      );

      if (matched.length < 3) {
        // Fallback to top 3 tools
        matched = allTools.slice(0, 3);
      } else {
        matched = matched.slice(0, 3);
      }

      setRecommendedTools(matched);
      setIsGenerating(false);
      toast.success("AI Tech Stack generated successfully!");
    }, 2400);
  };

  const handleAddAllToCompare = () => {
    if (!recommendedTools) return;
    recommendedTools.forEach((t) => addTool(t.id));
    toast.success("Added recommended stack to comparison dock!");
  };

  return (
    <div className="glow-ring relative rounded-3xl border border-primary/40 bg-card/80 p-6 sm:p-8 backdrop-blur-xl">
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-black">
          <Bot className="size-5" />
        </span>
        <h2 className="text-xl font-black tracking-tight text-foreground sm:text-2xl">
          AI Tech-Stack Builder <span className="text-primary">(Generative UI)</span>
        </h2>
      </div>

      <p className="mt-2 text-sm text-muted-foreground">
        Describe your business bottleneck (e.g., "automate LinkedIn lead gen and fast photo
        editing") to instantly build your tailored 3-tool tech stack.
      </p>

      <form onSubmit={handleGenerate} className="mt-6">
        <div className="relative flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., We need to automate B2B outbound email and SEO content marketing..."
              className="h-14 rounded-xl border border-border bg-input px-4 pr-10 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary"
            />
            <Sparkles className="absolute right-4 top-1/2 size-5 -translate-y-1/2 text-primary/60 pointer-events-none" />
          </div>

          <Button
            type="submit"
            disabled={isGenerating}
            size="lg"
            className="h-14 rounded-xl bg-primary px-7 text-base font-bold text-primary-foreground transition-all hover:scale-[1.02] hover:bg-primary/90"
          >
            {isGenerating ? (
              <div className="flex items-center gap-2">
                <Bot className="size-5 animate-spin text-black" />
                <span>Analyzing Stack…</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Sparkles className="size-5 text-black" />
                <span>Generate Stack</span>
              </div>
            )}
          </Button>
        </div>
      </form>

      {/* Loading State Animation */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-primary/30 bg-elevated/60 py-10 text-center"
          >
            <div className="pulse-glow flex size-16 items-center justify-center rounded-full bg-primary/20 text-primary">
              <Sparkles className="size-8 animate-bounce" />
            </div>
            <p className="mt-4 text-base font-semibold text-foreground">
              Synthesizing Optimal Software Architecture…
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Matching ROI pipelines, APIs & workflows
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recommended Stepper Timeline Output */}
      <AnimatePresence>
        {recommendedTools && !isGenerating && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-primary">
                Recommended 3-Step Tech Stack
              </h3>
              <Button
                size="sm"
                variant="outline"
                onClick={handleAddAllToCompare}
                className="gap-1.5 text-xs border-primary/40 hover:bg-primary/10"
              >
                <Scale className="size-3.5 text-primary" /> Add Stack to Compare
              </Button>
            </div>

            <div className="relative space-y-4 pl-4 sm:pl-6 border-l-2 border-primary/40">
              {recommendedTools.map((tool, idx) => (
                <motion.div
                  key={tool.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.15 }}
                  className="relative rounded-2xl border border-border bg-card p-4 sm:p-5"
                >
                  {/* Step Bullet */}
                  <div className="absolute -left-[27px] sm:-left-[35px] top-6 flex size-7 items-center justify-center rounded-full bg-primary font-black text-xs text-primary-foreground shadow">
                    {idx + 1}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <img
                        src={
                          tool.logoUrl ||
                          tool.logo_url ||
                          "https://api.dicebear.com/9.x/identicon/svg?seed=tool"
                        }
                        alt={tool.name}
                        className="size-12 rounded-xl border border-border bg-elevated object-cover"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-foreground text-base">{tool.name}</h4>
                          <span className="rounded bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">
                            {tool.category}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                          {tool.shortDescription || tool.short_description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => addTool(tool.id)}
                        className="text-xs text-muted-foreground hover:text-primary"
                      >
                        <Plus className="size-3.5 mr-1" /> Compare
                      </Button>
                      <Button
                        asChild
                        size="sm"
                        className="bg-primary text-xs font-bold text-primary-foreground"
                      >
                        <a
                          href={tool.websiteUrl || tool.website_url || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Get Deal <ArrowRight className="ml-1 size-3" />
                        </a>
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
