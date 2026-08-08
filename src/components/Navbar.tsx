import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  LogOut,
  Sparkles,
  Bookmark,
  Menu,
  PlusCircle,
  Home,
  Scale,
  Zap,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { handleGoogleSignIn, handleSignOut } from "@/lib/auth";
import { SidebarDrawer } from "@/components/SidebarDrawer";
import { useCompareStore } from "@/hooks/useCompareStore";

export function Navbar() {
  const { user, isAdmin } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { compareIds, setCompareOpen } = useCompareStore();

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Sidebar Navigation"
              className="text-foreground hover:bg-elevated hover:text-primary"
            >
              <Menu className="size-5" />
            </Button>

            <Link to="/" className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground font-black shadow-glow">
                <Sparkles className="size-4 text-black" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight">
                Iqra <span className="text-primary">Directory</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1.5 md:flex">
            <Button asChild variant="ghost" size="sm" className="hover:text-primary">
              <Link to="/">
                <Home className="size-4" /> Directory
              </Link>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCompareOpen(true)}
              className="gap-1.5 hover:text-primary"
            >
              <Scale className="size-4" />
              <span>Compare</span>
              {compareIds.length > 0 && (
                <span className="rounded-full bg-primary px-1.5 py-0.2 text-[10px] font-extrabold text-black">
                  {compareIds.length}
                </span>
              )}
            </Button>

            <Button asChild variant="ghost" size="sm" className="hover:text-primary">
              <Link to="/pricing">
                <Zap className="size-4 text-primary" /> Pricing
              </Link>
            </Button>

            <Button asChild variant="ghost" size="sm" className="hover:text-primary">
              <Link to="/dashboard">
                <BarChart3 className="size-4" /> Dashboard
              </Link>
            </Button>

            <Button asChild variant="ghost" size="sm" className="hover:text-primary">
              <Link to="/saved">
                <Bookmark className="size-4" /> Saved
              </Link>
            </Button>

            {isAdmin && (
              <Button asChild variant="ghost" size="sm" className="text-primary hover:text-primary">
                <Link to="/admin">
                  <ShieldCheck className="size-4" /> Admin
                </Link>
              </Button>
            )}

            <Button
              asChild
              variant="outline"
              size="sm"
              className="ml-1 border-primary/50 text-primary hover:bg-primary/10 font-extrabold"
            >
              <Link to="/submit-tool">
                <PlusCircle className="size-4" /> Submit Tool
              </Link>
            </Button>

            {user ? (
              <Button variant="ghost" size="sm" onClick={() => handleSignOut()} className="text-xs">
                <LogOut className="size-4" />
                <span className="max-w-[120px] truncate">{user.email}</span>
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => handleGoogleSignIn()}
                className="ml-1 bg-primary font-bold text-primary-foreground transition-transform hover:scale-[1.02] shadow-glow"
              >
                Sign in
              </Button>
            )}
          </nav>

          {/* Mobile menu trigger */}
          <div className="flex items-center gap-2 md:hidden">
            {user ? (
              <Button variant="ghost" size="icon" title="Sign out" onClick={() => handleSignOut()}>
                <LogOut className="size-4" />
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => handleGoogleSignIn()}
                className="bg-primary text-xs font-bold text-primary-foreground"
              >
                Sign in
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Sliding Sidebar Navigation Drawer */}
      <SidebarDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
    </>
  );
}
