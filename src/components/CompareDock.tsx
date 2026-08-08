import { useCompareStore } from "@/hooks/useCompareStore";
import { getStoredTools, type Tool } from "@/lib/directory";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Check, ArrowRight, Sparkles, Scale, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function CompareDock() {
  const { compareIds, removeTool, clearCompare, isCompareOpen, setCompareOpen } = useCompareStore();
  const allTools = getStoredTools();
  const selectedTools = allTools.filter((t) => compareIds.includes(t.id));

  if (compareIds.length === 0) return null;

  return (
    <>
      {/* Floating Bottom Dock */}
      <AnimatePresence>
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2"
        >
          <div className="glow-ring flex items-center gap-4 rounded-2xl border border-primary/50 bg-card/90 px-5 py-3.5 backdrop-blur-xl shadow-2xl">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-primary/20 text-xs font-bold text-primary">
                <Scale className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-foreground">
                  <span className="text-primary font-bold">{compareIds.length}</span>/3 Tools
                  Selected
                </p>
                <p className="text-[11px] text-muted-foreground">Compare features & ROI</p>
              </div>
            </div>

            {/* Thumbnails */}
            <div className="flex items-center gap-1.5 border-x border-border/80 px-3">
              {selectedTools.map((tool) => (
                <div key={tool.id} className="group relative">
                  <img
                    src={
                      tool.logoUrl ||
                      tool.logo_url ||
                      "https://api.dicebear.com/9.x/identicon/svg?seed=tool"
                    }
                    alt={tool.name}
                    className="size-8 rounded-md border border-border bg-elevated object-cover"
                  />
                  <button
                    onClick={() => removeTool(tool.id)}
                    className="absolute -right-1 -top-1 hidden size-4 items-center justify-center rounded-full bg-destructive text-white shadow group-hover:flex"
                    title="Remove tool"
                  >
                    <X className="size-2.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={clearCompare}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Clear
              </Button>

              <Button
                size="sm"
                onClick={() => setCompareOpen(true)}
                className="gap-1.5 bg-primary font-bold text-primary-foreground transition-transform hover:scale-[1.03]"
              >
                Compare Now
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Compare Modal */}
      <Dialog open={isCompareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="max-w-5xl border-primary/30 bg-background/95 p-6 backdrop-blur-2xl">
          <DialogHeader className="border-b border-border pb-4">
            <DialogTitle className="flex items-center gap-2 text-xl font-black">
              <Scale className="size-5 text-primary" />
              Tool Side-by-Side Comparison
            </DialogTitle>
          </DialogHeader>

          <div className="mt-4 grid grid-cols-1 divide-y divide-border overflow-x-auto sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {selectedTools.map((tool) => (
              <div key={tool.id} className="flex flex-col p-4">
                <div className="flex items-start justify-between">
                  <img
                    src={
                      tool.logoUrl ||
                      tool.logo_url ||
                      "https://api.dicebear.com/9.x/identicon/svg?seed=tool"
                    }
                    alt={tool.name}
                    className="size-14 rounded-xl border border-border bg-card object-cover"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 text-muted-foreground hover:text-destructive"
                    onClick={() => removeTool(tool.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>

                <h3 className="mt-3 text-lg font-bold text-foreground">{tool.name}</h3>
                <span className="mt-1 inline-block text-xs font-semibold text-primary">
                  {tool.category}
                </span>

                <p className="mt-2 text-xs text-muted-foreground line-clamp-3">
                  {tool.shortDescription || tool.short_description}
                </p>

                <div className="mt-4 rounded-lg bg-card p-3 border border-border">
                  <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                    Pricing
                  </span>
                  <p className="text-base font-extrabold text-foreground mt-0.5">
                    {tool.pricing || "Contact Vendor"}
                  </p>
                </div>

                {/* Pros */}
                <div className="mt-4 space-y-1.5 flex-1">
                  <p className="text-xs font-bold text-foreground">Key Advantages</p>
                  {(tool.pros && tool.pros.length > 0
                    ? tool.pros
                    : ["Verified functionality", "Fast setup"]
                  ).map((pro, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                      <Check className="size-3.5 text-primary shrink-0 mt-0.5" />
                      <span>{pro}</span>
                    </div>
                  ))}
                </div>

                {/* Cons */}
                <div className="mt-3 space-y-1.5">
                  <p className="text-xs font-bold text-muted-foreground">Considerations</p>
                  {(tool.cons && tool.cons.length > 0 ? tool.cons : ["Requires setup"]).map(
                    (con, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-1.5 text-xs text-muted-foreground"
                      >
                        <X className="size-3.5 text-destructive shrink-0 mt-0.5" />
                        <span>{con}</span>
                      </div>
                    ),
                  )}
                </div>

                {/* Sticky Action Button */}
                <div className="mt-6 pt-4 border-t border-border">
                  <Button
                    asChild
                    size="sm"
                    className="w-full bg-primary font-bold text-primary-foreground hover:bg-primary/90"
                  >
                    <a
                      href={tool.websiteUrl || tool.website_url || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Get Deal <ArrowRight className="ml-1 size-3.5" />
                    </a>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
