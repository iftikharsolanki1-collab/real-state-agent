import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/useAuth";
import { useCompareStore } from "@/hooks/useCompareStore";
import { handleGoogleSignIn, handleSignOut } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import {
  Home,
  Scale,
  Bookmark,
  PlusCircle,
  ShieldCheck,
  User as UserIcon,
  LogOut,
  Sparkles,
  ChevronRight,
  History,
  Zap,
  BarChart3,
} from "lucide-react";

interface SidebarDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SidebarDrawer({ open, onOpenChange }: SidebarDrawerProps) {
  const { user, isAdmin } = useAuth();
  const { compareIds, setCompareOpen } = useCompareStore();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-[300px] border-r border-border bg-card p-0 text-foreground sm:w-[350px]"
      >
        {/* Header with User Info */}
        <div className="border-b border-border bg-elevated/40 p-6">
          <div className="flex items-center gap-3">
            {user ? (
              <img
                src={
                  user.user_metadata?.avatar_url ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`
                }
                alt="User avatar"
                className="size-12 rounded-full border-2 border-primary bg-background object-cover"
              />
            ) : (
              <div className="flex size-12 items-center justify-center rounded-full border-2 border-border bg-background text-muted-foreground">
                <UserIcon className="size-6" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              {user ? (
                <>
                  <p className="truncate font-bold text-foreground">
                    {user.user_metadata?.full_name || "Iqra Directory User"}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </>
              ) : (
                <>
                  <p className="font-bold text-foreground">Guest User</p>
                  <button
                    onClick={() => {
                      onOpenChange(false);
                      handleGoogleSignIn();
                    }}
                    className="mt-0.5 text-xs font-semibold text-primary hover:underline"
                  >
                    Sign in with Google
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex flex-col justify-between p-4 h-[calc(100%-110px)]">
          <nav className="space-y-1.5">
            {/* List Your Tool Prominent Callout */}
            <Link
              to="/submit-tool"
              onClick={() => onOpenChange(false)}
              className="group relative flex items-center justify-between overflow-hidden rounded-xl border border-primary/60 bg-primary/10 px-4 py-3 text-sm font-bold text-primary transition-all hover:bg-primary/20"
            >
              <div className="flex items-center gap-3">
                <PlusCircle className="size-5 animate-pulse text-primary" />
                <span>List Your Tool</span>
              </div>
              <ChevronRight className="size-4 text-primary transition-transform group-hover:translate-x-1" />
            </Link>

            {/* Menu Items */}
            <DrawerItem
              to="/"
              icon={<Home className="size-4" />}
              label="Home Directory"
              onClick={() => onOpenChange(false)}
            />

            <DrawerItem
              to="/pricing"
              icon={<Zap className="size-4 text-primary" />}
              label="Pricing & Upgrades"
              onClick={() => onOpenChange(false)}
            />

            <DrawerItem
              to="/dashboard"
              icon={<BarChart3 className="size-4" />}
              label="Vendor Dashboard"
              onClick={() => onOpenChange(false)}
            />

            <button
              onClick={() => {
                onOpenChange(false);
                setCompareOpen(true);
              }}
              className="group relative flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium text-foreground transition-all hover:bg-elevated hover:text-primary"
            >
              <span className="absolute left-0 top-0 h-full w-1 rounded-r bg-primary opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="flex items-center gap-3">
                <Scale className="size-4 text-muted-foreground group-hover:text-primary" />
                <span>Compare Tools</span>
              </div>
              {compareIds.length > 0 && (
                <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-black">
                  {compareIds.length}
                </span>
              )}
            </button>

            <DrawerItem
              to="/saved"
              icon={<Bookmark className="size-4" />}
              label="Saved Tools"
              onClick={() => onOpenChange(false)}
            />

            <DrawerItem
              to="/submit-tool"
              icon={<History className="size-4 text-primary" />}
              label="My Submissions"
              onClick={() => onOpenChange(false)}
            />

            {isAdmin && (
              <DrawerItem
                to="/admin"
                icon={<ShieldCheck className="size-4 text-primary" />}
                label="Admin Dashboard"
                onClick={() => onOpenChange(false)}
              />
            )}
          </nav>

          {/* Bottom Actions */}
          <div className="border-t border-border pt-4">
            {user ? (
              <Button
                variant="ghost"
                onClick={() => {
                  onOpenChange(false);
                  handleSignOut();
                }}
                className="w-full justify-start gap-3 text-destructive hover:bg-destructive/10"
              >
                <LogOut className="size-4" />
                <span>Sign Out</span>
              </Button>
            ) : (
              <Button
                onClick={() => {
                  onOpenChange(false);
                  handleGoogleSignIn();
                }}
                className="w-full justify-center gap-2 font-bold bg-primary text-primary-foreground"
              >
                <Sparkles className="size-4 text-black" />
                Sign in with Google
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DrawerItem({
  to,
  icon,
  label,
  onClick,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-foreground transition-all hover:bg-elevated hover:text-primary"
    >
      <span className="absolute left-0 top-0 h-full w-1 rounded-r bg-primary opacity-0 transition-opacity group-hover:opacity-100" />
      <span className="text-muted-foreground group-hover:text-primary">{icon}</span>
      <span>{label}</span>
    </Link>
  );
}
