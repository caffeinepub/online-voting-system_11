import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Loader2, LogIn, LogOut, ShieldCheck, Vote } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

export function Navbar() {
  const { login, clear, loginStatus, identity, isInitializing } =
    useInternetIdentity();
  const isLoggedIn = !!identity;
  const isLoggingIn = loginStatus === "logging-in";
  const { data: isAdmin } = useIsAdmin();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Vote className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-foreground">
              VoteChain
            </span>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              data-ocid="nav.home_link"
              className="px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              activeProps={{
                className:
                  "px-4 py-2 rounded-md text-sm font-medium text-foreground bg-secondary",
              }}
            >
              Polls
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                data-ocid="nav.admin_link"
                className="px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                activeProps={{
                  className:
                    "px-4 py-2 rounded-md text-sm font-medium text-foreground bg-secondary",
                }}
              >
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin
                </span>
              </Link>
            )}
          </nav>

          {/* Auth */}
          <div className="flex items-center gap-3">
            {isInitializing ? (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            ) : isLoggedIn ? (
              <div className="flex items-center gap-3">
                {identity && (
                  <span className="hidden sm:block text-xs text-muted-foreground font-mono">
                    {identity.getPrincipal().toString().slice(0, 12)}…
                  </span>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => clear()}
                  data-ocid="nav.login_button"
                >
                  <LogOut className="h-4 w-4 mr-1.5" />
                  Sign Out
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                onClick={() => login()}
                disabled={isLoggingIn}
                data-ocid="nav.login_button"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {isLoggingIn ? (
                  <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                ) : (
                  <LogIn className="h-4 w-4 mr-1.5" />
                )}
                Sign In
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
