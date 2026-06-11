"use client";

import * as React from "react";
import { Calendar as CalendarIcon, Clock, Sparkles, AlertCircle, Trash2, CheckCircle2 } from "lucide-react";
import { useComposer } from "./composer-context";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MediaUploader } from "@/components/shared/media-uploader";
import { Avatar } from "@/components/ui/avatar";

export function PostComposer() {
  const { isOpen, editPostId, defaultDate, closeComposer, profiles, refreshData } = useComposer();

  const [selectedProfiles, setSelectedProfiles] = React.useState<string[]>([]);
  const [content, setContent] = React.useState("");
  const [mediaUrls, setMediaUrls] = React.useState<string[]>([]);
  const [status, setStatus] = React.useState("DRAFT");
  const [scheduledAt, setScheduledAt] = React.useState("");
  
  const [isLoading, setIsLoading] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Load post details if editing
  React.useEffect(() => {
    if (!isOpen) return;

    if (editPostId) {
      setIsFetching(true);
      setError(null);
      fetch(`/api/posts/${editPostId}`)
        .then((res) => {
          if (!res.ok) throw new Error("Failed to load post");
          return res.json();
        })
        .then((data) => {
          setContent(data.content);
          setMediaUrls(data.mediaUrls || []);
          setStatus(data.status);
          setSelectedProfiles(data.profiles.map((p: any) => p.id));
          
          if (data.scheduledAt) {
            // Format to YYYY-MM-DDTHH:MM for datetime-local input
            const date = new Date(data.scheduledAt);
            const yyyy = date.getFullYear();
            const mm = String(date.getMonth() + 1).padStart(2, "0");
            const dd = String(date.getDate()).padStart(2, "0");
            const hh = String(date.getHours()).padStart(2, "0");
            const min = String(date.getMinutes()).padStart(2, "0");
            setScheduledAt(`${yyyy}-${mm}-${dd}T${hh}:${min}`);
          } else {
            setScheduledAt("");
          }
        })
        .catch((err) => {
          setError("Failed to load post data for editing.");
          console.error(err);
        })
        .finally(() => {
          setIsFetching(false);
        });
    } else {
      // Clear forms for new post
      setContent("");
      setMediaUrls([]);
      setSelectedProfiles([]);
      setError(null);
      
      if (defaultDate) {
        setStatus("SCHEDULED");
        const date = new Date(defaultDate);
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, "0");
        const dd = String(date.getDate()).padStart(2, "0");
        const hh = String(date.getHours()).padStart(2, "0");
        const min = String(date.getMinutes()).padStart(2, "0");
        setScheduledAt(`${yyyy}-${mm}-${dd}T${hh}:${min}`);
      } else {
        setStatus("DRAFT");
        setScheduledAt("");
      }
    }
  }, [isOpen, editPostId, defaultDate]);


  const toggleProfile = (id: string) => {
    setSelectedProfiles((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  };

  const handleDelete = async () => {
    if (!editPostId) return;
    if (!confirm("Are you sure you want to delete this post?")) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/posts/${editPostId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        refreshData();
        closeComposer();
      } else {
        setError("Failed to delete post.");
      }
    } catch (err) {
      setError("An unexpected network error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProfiles.length === 0) {
      setError("Please select at least one social profile.");
      return;
    }
    if (!content.trim() && mediaUrls.length === 0) {
      setError("Please write some content or attach an image.");
      return;
    }
    if (status !== "DRAFT" && !scheduledAt) {
      setError("Please select a date and time to schedule the post.");
      return;
    }

    setIsLoading(true);
    setError(null);

    const payload = {
      content,
      mediaUrls,
      status,
      scheduledAt: status !== "DRAFT" ? new Date(scheduledAt).toISOString() : null,
      profileIds: selectedProfiles,
    };

    try {
      const url = editPostId ? `/api/posts/${editPostId}` : "/api/posts";
      const method = editPostId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save post");
      }

      refreshData();
      closeComposer();
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeComposer()}>
      <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-accent" />
            {editPostId ? "Edit Scheduled Post" : "Create Social Post"}
          </DialogTitle>
          <DialogDescription>
            Compose your updates, upload creatives, and choose your target channels.
          </DialogDescription>
        </DialogHeader>

        {isFetching ? (
          <div className="flex h-64 items-center justify-center text-slate-400">
            Loading post editor...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-600 border border-red-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Profiles selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Publish To
              </label>
              {profiles.length === 0 ? (
                <p className="text-xs text-slate-400 font-medium">
                  No social profiles connected yet. Go to Connected Accounts to link mock profiles first.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {profiles.map((profile) => {
                    const isSelected = selectedProfiles.includes(profile.id);
                    return (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() => toggleProfile(profile.id)}
                        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer shadow-2xs select-none ${
                          isSelected
                            ? "bg-slate-900 border-slate-900 text-white font-bold"
                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <Avatar
                          src={profile.avatarUrl}
                          alt={profile.name}
                          fallback={profile.name}
                          className="h-4.5 w-4.5 border border-slate-100 shrink-0"
                        />
                        <span>{profile.handle}</span>
                        {isSelected && <CheckCircle2 className="h-3 w-3 text-accent fill-accent text-white" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Post Content */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Post Message
              </label>
              <Textarea
                placeholder="What's on your brand's mind? Write engaging captions, hashtags, and links..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                disabled={isLoading}
                rows={4}
                className="resize-none"
              />
            </div>

            {/* Media Uploader */}
            <MediaUploader value={mediaUrls} onChange={setMediaUrls} disabled={isLoading} />

            {/* Post queue details (Status & Scheduling) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Approval Status
                </label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">Save as Draft</SelectItem>
                    <SelectItem value="PENDING_APPROVAL">Send for Team Approval</SelectItem>
                    <SelectItem value="SCHEDULED">Schedule for Automated Post</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {status !== "DRAFT" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Schedule Date & Time
                  </label>
                  <div className="relative">
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      disabled={isLoading}
                      required
                      className="flex h-10 w-full rounded-lg border border-slate-200 bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 focus:border-accent"
                    />
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className="flex items-center justify-between sm:justify-between w-full">
              {editPostId ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDelete}
                  disabled={isLoading}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 border-red-200"
                >
                  <Trash2 className="h-4 w-4 shrink-0 mr-1.5" />
                  <span>Delete</span>
                </Button>
              ) : (
                <div /> // Placeholder to align submit button to the right
              )}
              
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeComposer}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="accent" disabled={isLoading}>
                  {isLoading ? "Saving..." : editPostId ? "Update Post" : "Add to Queue"}
                </Button>
              </div>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
