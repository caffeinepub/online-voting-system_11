import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Poll, UserRole } from "../backend.d";
import { useActor } from "./useActor";

export function useActivePolls() {
  const { actor, isFetching } = useActor();
  return useQuery<Poll[]>({
    queryKey: ["activePolls"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActivePolls();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllPolls() {
  const { actor, isFetching } = useActor();
  return useQuery<Poll[]>({
    queryKey: ["allPolls"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPolls();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePoll(pollId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Poll>({
    queryKey: ["poll", pollId?.toString()],
    queryFn: async () => {
      if (!actor || pollId === null) throw new Error("No poll id");
      return actor.getPoll(pollId);
    },
    enabled: !!actor && !isFetching && pollId !== null,
  });
}

export function useVoteCounts(pollId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<bigint[]>({
    queryKey: ["voteCounts", pollId?.toString()],
    queryFn: async () => {
      if (!actor || pollId === null) return [];
      return actor.getAllVoteCounts(pollId);
    },
    enabled: !!actor && !isFetching && pollId !== null,
  });
}

export function useHasVoted(pollId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["hasVoted", pollId?.toString()],
    queryFn: async () => {
      if (!actor || pollId === null) return false;
      return actor.hasVoted(pollId);
    },
    enabled: !!actor && !isFetching && pollId !== null,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole>({
    queryKey: ["userRole"],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useVoteMutation() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      pollId,
      optionIndex,
    }: {
      pollId: bigint;
      optionIndex: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.vote(pollId, optionIndex);
    },
    onSuccess: (_, { pollId }) => {
      qc.invalidateQueries({ queryKey: ["voteCounts", pollId.toString()] });
      qc.invalidateQueries({ queryKey: ["hasVoted", pollId.toString()] });
    },
  });
}

export function useCreatePollMutation() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      description,
      options,
    }: {
      title: string;
      description: string;
      options: string[];
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createPoll(title, description, options);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allPolls"] });
      qc.invalidateQueries({ queryKey: ["activePolls"] });
    },
  });
}

export function useActivatePollMutation() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (pollId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.activatePoll(pollId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allPolls"] });
      qc.invalidateQueries({ queryKey: ["activePolls"] });
    },
  });
}

export function useClosePollMutation() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (pollId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.closePoll(pollId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allPolls"] });
      qc.invalidateQueries({ queryKey: ["activePolls"] });
    },
  });
}
