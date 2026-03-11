import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Loader2, Lock } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Type } from "../backend.d";
import { ResultsView } from "../components/ResultsView";
import { StatusBadge } from "../components/StatusBadge";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useHasVoted,
  usePoll,
  useVoteCounts,
  useVoteMutation,
} from "../hooks/useQueries";

export function PollDetailPage() {
  const { pollId } = useParams({ from: "/poll/$pollId" });
  const pollIdBig = BigInt(pollId);

  const { identity } = useInternetIdentity();
  const { data: poll, isLoading: pollLoading } = usePoll(pollIdBig);
  const { data: counts, isLoading: countsLoading } = useVoteCounts(pollIdBig);
  const { data: hasVoted, isLoading: hasVotedLoading } = useHasVoted(pollIdBig);
  const voteMutation = useVoteMutation();

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [justVoted, setJustVoted] = useState(false);

  const isLoading = pollLoading || countsLoading || hasVotedLoading;
  const isClosed = poll?.status === Type.closed;
  const showResults = hasVoted || justVoted || isClosed;
  const canVote =
    !!identity && poll?.status === Type.active && !hasVoted && !justVoted;

  async function handleSubmit() {
    if (selectedOption === null || !poll) return;
    try {
      await voteMutation.mutateAsync({
        pollId: pollIdBig,
        optionIndex: BigInt(selectedOption),
      });
      setJustVoted(true);
      toast.success("Your vote has been recorded!");
    } catch {
      toast.error("Failed to cast vote. Please try again.");
    }
  }

  if (isLoading) {
    return (
      <main className="container mx-auto px-4 py-10 max-w-2xl">
        <div data-ocid="poll.loading_state" className="space-y-6">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <div className="space-y-3 pt-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!poll) {
    return (
      <main className="container mx-auto px-4 py-10 max-w-2xl">
        <div data-ocid="poll.error_state" className="text-center py-20">
          <p className="text-muted-foreground">Poll not found.</p>
          <Link to="/">
            <Button variant="outline" className="mt-4">
              Back to Polls
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-10 max-w-2xl">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
      >
        <ArrowLeft className="h-4 w-4" />
        All Polls
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <Card className="border-border shadow-card">
          <CardHeader className="pb-4">
            <div className="flex items-start justify-between gap-4">
              <CardTitle className="font-display text-2xl font-bold leading-tight">
                {poll.title}
              </CardTitle>
              <StatusBadge status={poll.status} />
            </div>
            {poll.description && (
              <CardDescription className="text-base mt-2">
                {poll.description}
              </CardDescription>
            )}
          </CardHeader>

          <CardContent className="space-y-6">
            <AnimatePresence mode="wait">
              {!showResults ? (
                <motion.div
                  key="voting"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-3"
                >
                  {!identity && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg p-3 mb-4">
                      <Lock className="h-4 w-4 flex-shrink-0" />
                      Sign in to cast your vote
                    </div>
                  )}
                  <p className="text-sm font-semibold text-foreground">
                    Select an option:
                  </p>
                  {poll.options.map((option, idx) => {
                    const isSelected = selectedOption === idx;
                    return (
                      <button
                        type="button"
                        key={option}
                        onClick={() => canVote && setSelectedOption(idx)}
                        disabled={!canVote}
                        className={`w-full text-left px-5 py-4 rounded-xl border-2 transition-all duration-200 ${
                          isSelected
                            ? "border-primary bg-secondary text-foreground"
                            : "border-border bg-card hover:border-primary/50 hover:bg-secondary/50 text-muted-foreground hover:text-foreground"
                        } disabled:opacity-60 disabled:cursor-not-allowed`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`h-5 w-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${
                              isSelected
                                ? "border-primary bg-primary"
                                : "border-muted-foreground"
                            }`}
                          >
                            {isSelected && (
                              <div className="h-2 w-2 rounded-full bg-primary-foreground" />
                            )}
                          </div>
                          <span className="font-medium text-sm">{option}</span>
                        </div>
                      </button>
                    );
                  })}
                  <Button
                    className="w-full mt-2"
                    disabled={
                      selectedOption === null ||
                      !canVote ||
                      voteMutation.isPending
                    }
                    onClick={handleSubmit}
                    data-ocid="poll.submit_button"
                  >
                    {voteMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Submitting…
                      </>
                    ) : (
                      "Cast My Vote"
                    )}
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  {(justVoted || hasVoted) && !isClosed && (
                    <div className="flex items-center gap-2 text-sm font-medium text-primary bg-secondary rounded-lg p-3 mb-5">
                      <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                      {justVoted
                        ? "Vote recorded! Here are the results:"
                        : "You've already voted."}
                    </div>
                  )}
                  {isClosed && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg p-3 mb-5">
                      <Lock className="h-4 w-4 flex-shrink-0" />
                      This poll is closed.
                    </div>
                  )}
                  <ResultsView
                    options={poll.options}
                    counts={counts ?? poll.options.map(() => BigInt(0))}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </main>
  );
}
