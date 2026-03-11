import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Link, Navigate } from "@tanstack/react-router";
import { BarChart3, ChevronRight, Loader2, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Type } from "../backend.d";
import { StatusBadge } from "../components/StatusBadge";
import {
  useActivatePollMutation,
  useAllPolls,
  useClosePollMutation,
  useCreatePollMutation,
  useIsAdmin,
} from "../hooks/useQueries";

const activateOcids = [
  "admin.activate_button.1",
  "admin.activate_button.2",
  "admin.activate_button.3",
];
const closeOcids = [
  "admin.close_button.1",
  "admin.close_button.2",
  "admin.close_button.3",
];

export function AdminPage() {
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const { data: polls, isLoading: pollsLoading } = useAllPolls();
  const createMutation = useCreatePollMutation();
  const activateMutation = useActivatePollMutation();
  const closeMutation = useClosePollMutation();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState(["", ""]);

  if (adminLoading) {
    return (
      <main className="container mx-auto px-4 py-10">
        <div data-ocid="admin.loading_state" className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full" />
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" />;
  }

  function addOption() {
    setOptions((prev) => [...prev, ""]);
  }

  function removeOption(idx: number) {
    setOptions((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateOption(idx: number, value: string) {
    setOptions((prev) => prev.map((o, i) => (i === idx ? value : o)));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const validOptions = options.filter((o) => o.trim().length > 0);
    if (validOptions.length < 2) {
      toast.error("At least 2 options are required.");
      return;
    }
    if (!title.trim()) {
      toast.error("Poll title is required.");
      return;
    }
    try {
      await createMutation.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        options: validOptions,
      });
      toast.success("Poll created successfully!");
      setTitle("");
      setDescription("");
      setOptions(["", ""]);
    } catch {
      toast.error("Failed to create poll.");
    }
  }

  async function handleActivate(pollId: bigint) {
    try {
      await activateMutation.mutateAsync(pollId);
      toast.success("Poll activated!");
    } catch {
      toast.error("Failed to activate poll.");
    }
  }

  async function handleClose(pollId: bigint) {
    try {
      await closeMutation.mutateAsync(pollId);
      toast.success("Poll closed.");
    } catch {
      toast.error("Failed to close poll.");
    }
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <h1 className="font-display text-3xl font-bold text-foreground">
          Admin Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage polls and view results
        </p>
      </motion.div>

      <Tabs defaultValue="polls">
        <TabsList className="mb-6">
          <TabsTrigger value="polls" data-ocid="admin.polls.tab">
            All Polls
          </TabsTrigger>
          <TabsTrigger value="create" data-ocid="admin.create.tab">
            Create Poll
          </TabsTrigger>
        </TabsList>

        {/* All Polls Tab */}
        <TabsContent value="polls">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-display text-xl">All Polls</CardTitle>
              <CardDescription>
                Activate drafts or close active polls
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pollsLoading ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-14 w-full" />
                  ))}
                </div>
              ) : polls && polls.length > 0 ? (
                <Table data-ocid="admin.polls.table">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Options</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {polls.map((poll, idx) => (
                      <TableRow
                        key={poll.id.toString()}
                        data-ocid="admin.polls.row"
                      >
                        <TableCell className="font-medium">
                          <Link
                            to="/poll/$pollId"
                            params={{ pollId: poll.id.toString() }}
                            className="hover:text-primary transition-colors flex items-center gap-1"
                          >
                            {poll.title}
                            <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                          </Link>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={poll.status} />
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {poll.options.length}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              to="/poll/$pollId"
                              params={{ pollId: poll.id.toString() }}
                            >
                              <Button variant="ghost" size="sm">
                                <BarChart3 className="h-3.5 w-3.5 mr-1" />
                                Results
                              </Button>
                            </Link>
                            {poll.status === Type.draft && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleActivate(poll.id)}
                                disabled={activateMutation.isPending}
                                data-ocid={
                                  activateOcids[idx] ??
                                  "admin.activate_button.1"
                                }
                              >
                                {activateMutation.isPending ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  "Activate"
                                )}
                              </Button>
                            )}
                            {poll.status === Type.active && (
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleClose(poll.id)}
                                disabled={closeMutation.isPending}
                                data-ocid={
                                  closeOcids[idx] ?? "admin.close_button.1"
                                }
                              >
                                {closeMutation.isPending ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  "Close"
                                )}
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div
                  data-ocid="admin.polls.empty_state"
                  className="text-center py-12 text-muted-foreground"
                >
                  No polls yet. Create one in the &quot;Create Poll&quot; tab.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Create Poll Tab */}
        <TabsContent value="create">
          <Card className="border-border max-w-2xl">
            <CardHeader>
              <CardTitle className="font-display text-xl">
                Create New Poll
              </CardTitle>
              <CardDescription>
                New polls start as drafts — activate them when ready
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="poll-title">Poll Title *</Label>
                  <Input
                    id="poll-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Best programming language for 2026?"
                    required
                    data-ocid="admin.poll_title_input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="poll-desc">Description</Label>
                  <Textarea
                    id="poll-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide context for voters…"
                    rows={3}
                    data-ocid="admin.poll_description_textarea"
                  />
                </div>

                <div className="space-y-3">
                  <Label>Options (minimum 2)</Label>
                  {options.map((opt, idx) => (
                    <div
                      key={`option-${String(idx)}`}
                      className="flex items-center gap-2"
                    >
                      <Input
                        value={opt}
                        onChange={(e) => updateOption(idx, e.target.value)}
                        placeholder={`Option ${idx + 1}`}
                        data-ocid="admin.poll.option_input"
                      />
                      {options.length > 2 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeOption(idx)}
                          className="flex-shrink-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addOption}
                    data-ocid="admin.add_option_button"
                  >
                    <Plus className="h-4 w-4 mr-1.5" />
                    Add Option
                  </Button>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={createMutation.isPending}
                  data-ocid="admin.submit_button"
                >
                  {createMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating…
                    </>
                  ) : (
                    "Create Poll"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
}
