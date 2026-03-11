import { motion } from "motion/react";

interface ResultsViewProps {
  options: string[];
  counts: bigint[];
}

export function ResultsView({ options, counts }: ResultsViewProps) {
  const numCounts = counts.map((c) => Number(c));
  const total = numCounts.reduce((a, b) => a + b, 0);
  const maxCount = Math.max(...numCounts, 1);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
        <span>Results</span>
        <span>
          {total} vote{total !== 1 ? "s" : ""} total
        </span>
      </div>
      {options.map((option, idx) => {
        const count = numCounts[idx] ?? 0;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        const isLeading = count === maxCount && count > 0;
        return (
          <motion.div
            key={option}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1, duration: 0.4 }}
            className="space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-sm font-medium ${
                  isLeading ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {option}
                {isLeading && total > 0 && (
                  <span className="ml-2 text-xs font-semibold text-accent-foreground bg-accent/60 px-1.5 py-0.5 rounded">
                    Leading
                  </span>
                )}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{count}</span>
                <span
                  className={`text-sm font-bold min-w-[3rem] text-right ${
                    isLeading ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {pct}%
                </span>
              </div>
            </div>
            <div className="h-3 bg-secondary rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${
                  isLeading ? "vote-bar-leading" : "vote-bar-fill"
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{
                  delay: idx * 0.1 + 0.2,
                  duration: 0.7,
                  ease: "easeOut",
                }}
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
