import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Users, Vote } from "lucide-react";
import { motion } from "motion/react";
import { type Poll, Type } from "../backend.d";
import { StatusBadge } from "../components/StatusBadge";
import { useActivePolls, useAllPolls, useIsAdmin } from "../hooks/useQueries";

const ocidMarkers = [
  "poll.item.1",
  "poll.item.2",
  "poll.item.3",
  "poll.item.4",
  "poll.item.5",
  "poll.item.6",
];

function PollCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-4">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <div className="flex justify-between items-center pt-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-9 w-20 rounded-md" />
      </div>
    </div>
  );
}

function PollCard({ poll, index }: { poll: Poll; index: number }) {
  const ocid = ocidMarkers[index] ?? `poll.item.${index + 1}`;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.45 }}
      data-ocid={ocid}
    >
      <Card className="h-full flex flex-col hover:shadow-card-hover transition-shadow duration-300 border-border">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <CardTitle className="text-base font-display font-semibold leading-snug line-clamp-2">
              {poll.title}
            </CardTitle>
            <StatusBadge status={poll.status} />
          </div>
          {poll.description && (
            <CardDescription className="line-clamp-3 text-sm">
              {poll.description}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="flex-1">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Vote className="h-3.5 w-3.5" />
            <span>{poll.options.length} options</span>
          </div>
        </CardContent>
        <CardFooter className="pt-0">
          <Link
            to="/poll/$pollId"
            params={{ pollId: poll.id.toString() }}
            className="w-full"
          >
            <Button
              className="w-full"
              variant={poll.status === Type.active ? "default" : "outline"}
              data-ocid="poll.vote_button"
            >
              {poll.status === Type.active ? (
                <>
                  Cast Vote <ArrowRight className="ml-2 h-4 w-4" />
                </>
              ) : (
                "View Results"
              )}
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </motion.div>
  );
}

export function HomePage() {
  const { data: isAdmin } = useIsAdmin();
  const activePollsQuery = useActivePolls();
  const allPollsQuery = useAllPolls();

  const query = isAdmin ? allPollsQuery : activePollsQuery;
  const { data: polls, isLoading, isError } = query;

  return (
    <main className="container mx-auto px-4 py-10">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-12"
      >
        <div className="relative overflow-hidden rounded-2xl bg-primary px-8 py-12 text-primary-foreground">
          <div
            className="absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                "url('/assets/generated/votechain-hero-pattern.dim_1200x400.png')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <Users className="h-5 w-5 opacity-80" />
              <span className="text-sm font-medium opacity-80">
                Decentralized Democratic Voting
              </span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-3 leading-tight">
              Your Voice,
              <br />
              <span className="opacity-90">Your Vote.</span>
            </h1>
            <p className="text-base opacity-75 max-w-md">
              Transparent, tamper-proof polling on the Internet Computer. Every
              vote counted, every result verifiable.
            </p>
          </div>
          <div className="absolute bottom-0 right-0 w-48 h-48 opacity-10">
            <Vote className="w-full h-full" />
          </div>
        </div>
      </motion.div>

      {/* Polls Section */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">
            {isAdmin ? "All Polls" : "Active Polls"}
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isAdmin
              ? "Manage and monitor all polls"
              : "Open polls accepting votes now"}
          </p>
        </div>
        {isAdmin && (
          <Link to="/admin">
            <Button
              variant="outline"
              size="sm"
              data-ocid="admin.create_poll_button"
            >
              <ShieldCheck className="h-4 w-4 mr-1.5" />
              Admin Panel
            </Button>
          </Link>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div
          data-ocid="poll.loading_state"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <PollCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div
          data-ocid="poll.error_state"
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <Clock className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            Failed to load polls. Please try again.
          </p>
        </div>
      )}

      {/* Polls Grid */}
      {!isLoading && !isError && polls && polls.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {polls.map((poll, idx) => (
            <PollCard key={poll.id.toString()} poll={poll} index={idx} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && polls && polls.length === 0 && (
        <motion.div
          data-ocid="poll.empty_state"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <div className="h-20 w-20 rounded-2xl bg-secondary flex items-center justify-center mb-6">
            <Vote className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="font-display text-xl font-semibold text-foreground mb-2">
            No active polls right now
          </h3>
          <p className="text-muted-foreground max-w-sm">
            Check back soon — new polls are created regularly. Sign in to get
            notified when new votes open.
          </p>
        </motion.div>
      )}
    </main>
  );
}

// Need to import ShieldCheck here too
import { ShieldCheck } from "lucide-react";
