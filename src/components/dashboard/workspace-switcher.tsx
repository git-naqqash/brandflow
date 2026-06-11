"use client";

import * as React from "react";
import { ChevronDown, Plus, Check, Briefcase } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Workspace {
  id: string;
  name: string;
}

interface WorkspaceSwitcherProps {
  workspaces: Workspace[];
  activeId: string;
}

export function WorkspaceSwitcher({ workspaces, activeId }: WorkspaceSwitcherProps) {
  const router = useRouter();
  const [isNewOpen, setIsNewOpen] = React.useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const activeWorkspace = workspaces.find((w) => w.id === activeId) || workspaces[0];

  const handleSelect = async (workspaceId: string) => {
    try {
      const response = await fetch("/api/workspaces/active", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId }),
      });

      if (response.ok) {
        router.refresh();
      }
    } catch (err) {
      console.error("Failed to switch workspace", err);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newWorkspaceName }),
      });

      if (response.ok) {
        const data = await response.json();
        setNewWorkspaceName("");
        setIsNewOpen(false);
        // Switch to the newly created workspace
        await handleSelect(data.id);
      }
    } catch (err) {
      console.error("Failed to create workspace", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <button className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-2.5 text-left text-sm font-semibold shadow-sm transition-all hover:bg-slate-50 cursor-pointer">
            <span className="flex items-center gap-2.5 truncate">
              {/* Badge/Icon with initials */}
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-primary font-bold text-white text-xs">
                {activeWorkspace?.name.slice(0, 2).toUpperCase()}
              </span>
              <span className="truncate text-slate-800 font-semibold">{activeWorkspace?.name}</span>
            </span>
            <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56 mt-1">
          <DropdownMenuLabel>Select Workspace</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {workspaces.map((workspace) => (
            <DropdownMenuItem
              key={workspace.id}
              onClick={() => handleSelect(workspace.id)}
              className="flex items-center justify-between py-2"
            >
              <span className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded bg-slate-100 font-semibold text-slate-600 text-[10px]">
                  {workspace.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="truncate">{workspace.name}</span>
              </span>
              {workspace.id === activeId && <Check className="h-4 w-4 text-accent" />}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setIsNewOpen(true)}
            className="flex items-center gap-2 text-accent font-semibold hover:bg-slate-50 py-2"
          >
            <Plus className="h-4 w-4" />
            <span>Create New Workspace</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Dialog to create workspace */}
      <Dialog open={isNewOpen} onOpenChange={setIsNewOpen}>
        <DialogContent>
          <form onSubmit={handleCreate}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-accent" />
                Create Workspace
              </DialogTitle>
              <DialogDescription>
                Add another brand or organization workspace. You can switch between them anytime.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Workspace Name
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Acme Agency, Personal Blog"
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsNewOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" variant="accent" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Workspace"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
