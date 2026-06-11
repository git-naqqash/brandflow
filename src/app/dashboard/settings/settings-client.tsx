"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Briefcase, Users, UserPlus, ShieldAlert, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";

interface Member {
  id: string;
  role: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  };
}

interface Workspace {
  id: string;
  name: string;
  members: Member[];
}

interface SettingsClientProps {
  initialWorkspace: Workspace;
  currentUserRole: string;
}

export function SettingsClient({ initialWorkspace, currentUserRole }: SettingsClientProps) {
  const router = useRouter();
  const [workspace, setWorkspace] = React.useState<Workspace>(initialWorkspace);
  const [workspaceName, setWorkspaceName] = React.useState(initialWorkspace.name);
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState("MEMBER");
  
  const [isSubmittingName, setIsSubmittingName] = React.useState(false);
  const [isInviting, setIsInviting] = React.useState(false);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setWorkspace(initialWorkspace);
    setWorkspaceName(initialWorkspace.name);
  }, [initialWorkspace]);

  const isAdmin = currentUserRole === "ADMIN";

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceName.trim() || workspaceName.trim() === workspace.name) return;

    setIsSubmittingName(true);
    setSuccess(null);
    setError(null);

    try {
      const response = await fetch("/api/workspaces/details", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: workspaceName.trim() }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess("Workspace name updated successfully!");
        setWorkspace((prev) => ({ ...prev, name: data.name }));
        router.refresh();
      } else {
        setError(data.error || "Failed to update workspace name.");
      }
    } catch (err) {
      setError("An unexpected network error occurred.");
    } finally {
      setIsSubmittingName(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    setIsInviting(true);
    setSuccess(null);
    setError(null);

    try {
      const response = await fetch("/api/workspaces/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: inviteEmail.trim(),
          role: inviteRole,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(`Successfully added ${inviteEmail} to workspace!`);
        setInviteEmail("");
        // Append member locally
        setWorkspace((prev) => ({
          ...prev,
          members: [...prev.members, data],
        }));
        router.refresh();
      } else {
        setError(data.error || "Failed to add workspace member.");
      }
    } catch (err) {
      setError("An unexpected network error occurred.");
    } finally {
      setIsInviting(false);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role.toUpperCase()) {
      case "ADMIN":
        return "bg-indigo-50 text-indigo-700 border-indigo-200/50";
      case "CLIENT":
        return "bg-amber-50 text-amber-700 border-amber-200/50";
      default: // MEMBER
        return "bg-teal-50 text-teal-700 border-teal-200/50";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Sidebar Workspace Details */}
      <div className="space-y-6 lg:col-span-1">
        <Card className="border border-slate-200 bg-white shadow-xs rounded-xl overflow-hidden">
          <CardHeader className="p-5 border-b border-slate-50">
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-4.5 w-4.5 text-accent" />
              <span>Workspace Info</span>
            </CardTitle>
            <CardDescription>Configure general workspace brand settings.</CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form onSubmit={handleUpdateName} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Brand Name
                </label>
                <Input
                  type="text"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  disabled={isSubmittingName || !isAdmin}
                  required
                />
              </div>

              {isAdmin ? (
                <Button
                  type="submit"
                  variant="accent"
                  disabled={isSubmittingName || workspaceName.trim() === workspace.name}
                  className="w-full font-semibold cursor-pointer"
                >
                  {isSubmittingName ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : null}
                  <span>Save Changes</span>
                </Button>
              ) : (
                <div className="rounded-lg bg-slate-50 border p-3 flex gap-2 text-xs text-slate-400">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>Only Workspace Admins can change settings. Your role: {currentUserRole}</span>
                </div>
              )}
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Main Panel: Team Access Control */}
      <div className="space-y-6 lg:col-span-2">
        {success && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3.5 text-xs font-semibold text-red-700 border border-red-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Card className="border border-slate-200 bg-white shadow-xs rounded-xl overflow-hidden">
          <CardHeader className="p-5 border-b border-slate-50">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-4.5 w-4.5 text-accent" />
              <span>Workspace Members</span>
            </CardTitle>
            <CardDescription>Control who has access to coordinate calendars and approve posts.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="p-4">Name & Email</th>
                    <th className="p-4">Role Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                  {workspace.members.map((member) => (
                    <tr key={member.id} className="hover:bg-slate-50/50">
                      <td className="p-4 flex items-center gap-3">
                        <Avatar
                          src={member.user.image}
                          fallback={member.user.name || "U"}
                          className="h-8 w-8 ring-2 ring-slate-100"
                        />
                        <div>
                          <p className="font-bold text-slate-800">{member.user.name || "Team Member"}</p>
                          <p className="text-[10px] text-slate-400 font-semibold">{member.user.email}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${getRoleBadgeColor(member.role)}`}>
                          {member.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Invite Member Section (Admins only) */}
        {isAdmin && (
          <Card className="border border-slate-200 bg-white shadow-xs rounded-xl overflow-hidden">
            <CardHeader className="p-5 border-b border-slate-50">
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-4.5 w-4.5 text-accent" />
                <span>Add Workspace Member</span>
              </CardTitle>
              <CardDescription>Grant other team members or client stakeholders access to this workspace.</CardDescription>
            </CardHeader>
            <CardContent className="p-5">
              <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 space-y-1">
                  <Input
                    type="email"
                    placeholder="teammate@company.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    disabled={isInviting}
                    required
                  />
                </div>
                
                <div className="w-full sm:w-44 space-y-1">
                  <Select value={inviteRole} onValueChange={setInviteRole}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MEMBER">Member (Composer)</SelectItem>
                      <SelectItem value="CLIENT">Client (Approver)</SelectItem>
                      <SelectItem value="ADMIN">Admin (Owner)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button type="submit" variant="accent" disabled={isInviting || !inviteEmail} className="font-semibold cursor-pointer">
                  {isInviting ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : null}
                  <span>Add Member</span>
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>

    </div>
  );
}
