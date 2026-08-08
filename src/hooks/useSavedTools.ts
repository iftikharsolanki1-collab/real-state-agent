import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const LOCAL_KEY = "iqra_saved_tools";

function getLocalSaved(): Set<string> {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function saveLocalSaved(set: Set<string>) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(Array.from(set)));
  } catch (err) {
    console.warn("Could not write to local storage:", err);
  }
}

export function useSavedToolIds() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["saved-tools", user?.id ?? "anon"],
    queryFn: async () => {
      const local = getLocalSaved();
      if (!user) return local;
      try {
        const { data, error } = await supabase.from("saved_tools").select("tool_id");
        if (error) throw error;
        const dbIds = (data ?? []).map((row) => row.tool_id);
        const combined = new Set([...Array.from(local), ...dbIds]);
        return combined;
      } catch (err) {
        console.warn("Using local saved tools fallback:", err);
        return local;
      }
    },
  });
}

export function useToggleSaved() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ toolId, saved }: { toolId: string; saved: boolean }) => {
      // Local storage fallback so bookmarking ALWAYS works immediately
      const current = getLocalSaved();
      if (saved) {
        current.delete(toolId);
      } else {
        current.add(toolId);
      }
      saveLocalSaved(current);

      if (user) {
        try {
          if (saved) {
            await supabase
              .from("saved_tools")
              .delete()
              .eq("tool_id", toolId)
              .eq("user_id", user.id);
          } else {
            await supabase.from("saved_tools").insert({ tool_id: toolId, user_id: user.id });
          }
        } catch (dbErr) {
          console.warn("Supabase save sync notice:", dbErr);
        }
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["saved-tools"] });
      qc.invalidateQueries({ queryKey: ["saved-tools-list"] });
    },
  });
}
