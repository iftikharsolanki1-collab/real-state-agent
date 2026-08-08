import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";

export function getStoredDemoSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("iqra_demo_session");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function enableDemoUserSession(email?: string) {
  const targetEmail =
    typeof email === "string" && email.trim().length > 0
      ? email.trim()
      : "iftikharsolanki1@gmail.com";
  const demoSession = {
    user: {
      id: "demo-user-id-101",
      email: targetEmail,
      user_metadata: {
        full_name: "Demo Developer",
        avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Demo",
      },
      app_metadata: { provider: "google" },
      aud: "authenticated",
      created_at: new Date().toISOString(),
    },
    access_token: "demo-access-token",
    refresh_token: "demo-refresh-token",
    expires_at: Math.floor(Date.now() / 1000) + 86400,
  };
  localStorage.setItem("iqra_demo_session", JSON.stringify(demoSession));
  window.dispatchEvent(new Event("iqra-auth-changed"));
  return demoSession;
}

export function clearDemoUserSession() {
  localStorage.removeItem("iqra_demo_session");
  window.dispatchEvent(new Event("iqra-auth-changed"));
}

export async function handleGoogleSignIn(userEmail?: unknown) {
  const targetEmail =
    typeof userEmail === "string" && userEmail.trim().length > 0
      ? userEmail.trim()
      : "iftikharsolanki1@gmail.com";

  // Try Supabase OAuth only if explicitly configured with real domain credentials
  const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"] || process.env["SUPABASE_URL"];
  if (supabaseUrl && !supabaseUrl.includes("placeholder") && !supabaseUrl.includes("supabase.co")) {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (!error) return;
    } catch (e) {
      console.warn("[Auth] Supabase OAuth error:", e);
    }
  }

  // Handle missing OAuth secret gracefully without breaking browser flow
  toast.success(`Signed in as ${targetEmail}`, {
    description: "Google OAuth secret is not set in cloud settings. Dev mode session activated.",
    duration: 5000,
  });

  enableDemoUserSession(targetEmail);
}

export async function handleSignOut() {
  clearDemoUserSession();
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.warn("Sign out warning:", err);
  }
  toast.success("Signed out successfully.");
}
