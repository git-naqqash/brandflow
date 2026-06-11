"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Video,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Link as LinkIcon,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { TwitterIcon, FacebookIcon, InstagramIcon, LinkedinIcon } from "@/components/shared/icons";

interface SocialProfile {
  id: string;
  platform: string;
  name: string;
  handle: string;
  avatarUrl: string | null;
  status: string;
}

interface ProfilesClientProps {
  initialProfiles: SocialProfile[];
}

export function ProfilesClient({ initialProfiles }: ProfilesClientProps) {
  const router = useRouter();
  const [profiles, setProfiles] = React.useState<SocialProfile[]>(initialProfiles);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [selectedPlatform, setSelectedPlatform] = React.useState<string>("FACEBOOK");
  const [mockName, setMockName] = React.useState("");
  const [mockHandle, setMockHandle] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Sync initialProfiles if they change via server refresh
  React.useEffect(() => {
    setProfiles(initialProfiles);
  }, [initialProfiles]);

  const platformMeta: Record<
    string,
    { name: string; icon: React.ReactNode; color: string; defaultName: string; defaultHandle: string; defaultAvatar: string }
  > = {
    FACEBOOK: {
      name: "Facebook Page",
      icon: <FacebookIcon className="h-5 w-5" />,
      color: "bg-blue-600 text-white hover:bg-blue-700",
      defaultName: "Acme Corp Facebook",
      defaultHandle: "@acmecorp",
      defaultAvatar: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=150&auto=format&fit=crop&q=80",
    },
    INSTAGRAM: {
      name: "Instagram Business",
      icon: <InstagramIcon className="h-5 w-5" />,
      color: "bg-pink-600 text-white hover:bg-pink-700",
      defaultName: "Acme Corp Instagram",
      defaultHandle: "@acme_instagram",
      defaultAvatar: "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=150&auto=format&fit=crop&q=80",
    },
    TWITTER: {
      name: "Twitter / X Profile",
      icon: <TwitterIcon className="h-5 w-5" />,
      color: "bg-slate-900 text-white hover:bg-slate-800",
      defaultName: "Acme Corp X",
      defaultHandle: "@acme_x",
      defaultAvatar: "https://images.unsplash.com/photo-1611605698335-8b15d27e03f9?w=150&auto=format&fit=crop&q=80",
    },
    LINKEDIN: {
      name: "LinkedIn Company",
      icon: <LinkedinIcon className="h-5 w-5" />,
      color: "bg-indigo-700 text-white hover:bg-indigo-800",
      defaultName: "Acme Corp LinkedIn",
      defaultHandle: "acme-corp",
      defaultAvatar: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=150&auto=format&fit=crop&q=80",
    },
    TIKTOK: {
      name: "TikTok Creator",
      icon: <Video className="h-5 w-5" />,
      color: "bg-teal-950 text-white hover:bg-black",
      defaultName: "Acme Corp TikTok",
      defaultHandle: "@acme_tiktok",
      defaultAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    },
  };

  const handleOpenConnect = (platform: string) => {
    const meta = platformMeta[platform];
    setSelectedPlatform(platform);
    setMockName(meta.defaultName);
    setMockHandle(meta.defaultHandle);
    setError(null);
    setIsDialogOpen(true);
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mockName.trim() || !mockHandle.trim()) return;

    setIsSubmitting(true);
    setError(null);

    const meta = platformMeta[selectedPlatform];

    try {
      const response = await fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: selectedPlatform,
          name: mockName,
          handle: mockHandle,
          avatarUrl: meta.defaultAvatar,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to link channel");
      }

      setProfiles((prev) => [...prev, data]);
      setIsDialogOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDisconnect = async (id: string) => {
    if (!confirm("Are you sure you want to disconnect this account? All scheduled posts pending only on this channel will fail.")) {
      return;
    }

    try {
      const response = await fetch(`/api/profiles/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setProfiles((prev) => prev.filter((p) => p.id !== id));
        router.refresh();
      }
    } catch (err) {
      console.error("Failed to disconnect profile", err);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* List of Connected Profiles */}
      <div className="lg:col-span-2 space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Connected Accounts ({profiles.length})
        </h3>

        {profiles.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center shadow-xs">
            <LinkIcon className="h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-slate-800">No Channels Connected</p>
            <p className="text-xs text-slate-400 max-w-xs mt-1">
              Connect social accounts on the right side panel to publish scheduled posts.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profiles.map((profile) => {
              const meta = platformMeta[profile.platform.toUpperCase()];
              return (
                <Card key={profile.id} className="border border-slate-200 bg-white shadow-xs rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative">
                        <Avatar
                          src={profile.avatarUrl}
                          alt={profile.name}
                          fallback={profile.name}
                          className="h-11 w-11 border border-slate-100"
                        />
                        {/* Mini platform icon overlay */}
                        <span className={`absolute -bottom-1 -right-1 flex h-5.5 w-5.5 items-center justify-center rounded-full border border-white text-white p-1 text-[10px] shadow-xs ${
                          profile.platform.toUpperCase() === "FACEBOOK" ? "bg-blue-600" :
                          profile.platform.toUpperCase() === "INSTAGRAM" ? "bg-pink-600" :
                          profile.platform.toUpperCase() === "TWITTER" ? "bg-black" :
                          profile.platform.toUpperCase() === "LINKEDIN" ? "bg-indigo-700" : "bg-teal-950"
                        }`}>
                          {meta?.icon}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-800">{profile.name}</p>
                        <p className="truncate text-xs text-slate-400">{profile.handle}</p>
                        <span className="inline-flex mt-1 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-100/50">
                          <CheckCircle className="h-3 w-3" />
                          <span>Connected</span>
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDisconnect(profile.id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors border border-transparent hover:border-red-100 cursor-pointer"
                      title="Disconnect Account"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Connection Panel */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Available Integrations
        </h3>
        
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <p className="text-xs text-slate-500 leading-normal">
            Choose a mock network below to link to this workspace. This simulates standard OAuth callbacks and links mock accounts instantly.
          </p>

          <div className="space-y-2 pt-2">
            {Object.keys(platformMeta).map((platform) => {
              const meta = platformMeta[platform];
              const isAlreadyConnected = profiles.some(
                (p) => p.platform.toUpperCase() === platform
              );

              return (
                <div
                  key={platform}
                  className="flex items-center justify-between gap-3 border border-slate-100 rounded-xl p-3 bg-slate-50/50"
                >
                  <div className="flex items-center gap-3">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${meta.color.split(" ")[0]} p-1.5`}>
                      {meta.icon}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{meta.name}</p>
                      <p className="text-[10px] text-slate-400">Mock Direct Integration</p>
                    </div>
                  </div>

                  <Button
                    onClick={() => handleOpenConnect(platform)}
                    variant={isAlreadyConnected ? "outline" : "default"}
                    size="sm"
                    className="font-semibold text-xs h-8 cursor-pointer"
                  >
                    {isAlreadyConnected ? "Link Another" : "Connect"}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Connect Mock Account Modal Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <form onSubmit={handleConnect}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <LinkIcon className="h-5 w-5 text-accent" />
                Connect {platformMeta[selectedPlatform]?.name}
              </DialogTitle>
              <DialogDescription>
                Simulate linking a social handle to your brand space. No real credentials needed!
              </DialogDescription>
            </DialogHeader>

            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-600 border border-red-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Profile / Page Name
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Acme Corporation"
                  value={mockName}
                  onChange={(e) => setMockName(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Social Handle
                </label>
                <Input
                  type="text"
                  placeholder="e.g. @acmecorp"
                  value={mockHandle}
                  onChange={(e) => setMockHandle(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" variant="accent" disabled={isSubmitting}>
                {isSubmitting ? "Linking..." : "Authorize Mock Connection"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
