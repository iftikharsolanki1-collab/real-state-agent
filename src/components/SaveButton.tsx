import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { useSavedToolIds, useToggleSaved } from "@/hooks/useSavedTools";
import { cn } from "@/lib/utils";

export function SaveButton({ toolId, size = "sm" }: { toolId: string; size?: "sm" | "lg" }) {
  const { data: savedIds } = useSavedToolIds();
  const toggle = useToggleSaved();
  const saved = savedIds?.has(toolId) ?? false;

  async function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    try {
      await toggle.mutateAsync({ toolId, saved });
      toast(saved ? "Removed from saved shortlist" : "Saved tool to your shortlist!");
    } catch {
      toast.error("Could not update your saved tools.");
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={saved ? "Remove from saved tools" : "Save tool"}
      aria-pressed={saved}
      className={cn(
        "grid shrink-0 place-items-center rounded-lg border transition-all duration-200 active:scale-90",
        size === "lg" ? "size-11" : "size-9",
        saved
          ? "border-primary/60 bg-primary/10 text-primary shadow-[var(--shadow-glow)]"
          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
      )}
    >
      <Bookmark
        className={cn(
          "transition-transform duration-200",
          size === "lg" ? "size-5" : "size-4",
          saved && "scale-110 fill-current",
        )}
      />
    </button>
  );
}
