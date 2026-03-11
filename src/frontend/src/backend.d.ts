import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Poll {
    id: bigint;
    status: Type;
    title: string;
    createdAt: bigint;
    description: string;
    options: Array<string>;
}
export enum Type {
    closed = "closed",
    active = "active",
    draft = "draft"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    activatePoll(pollId: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    closePoll(pollId: bigint): Promise<void>;
    createPoll(title: string, description: string, options: Array<string>): Promise<bigint>;
    getActivePolls(): Promise<Array<Poll>>;
    getAllPolls(): Promise<Array<Poll>>;
    getAllVoteCounts(pollId: bigint): Promise<Array<bigint>>;
    getCallerUserRole(): Promise<UserRole>;
    getPoll(pollId: bigint): Promise<Poll>;
    getVoteCounts(pollId: bigint): Promise<Array<bigint>>;
    hasVoted(pollId: bigint): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    vote(pollId: bigint, optionIndex: bigint): Promise<void>;
}
