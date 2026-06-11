"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Clock,
  User,
  ThumbsUp,
  ThumbsDown,
  Edit2,
  AlertTriangle,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Calendar,
} from "lucide-react";
import { TwitterIcon, FacebookIcon, InstagramIcon, LinkedinIcon } from "@/components/shared/icons";
import { useComposer } from "@/components/posts/composer-context";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/ui/avatar";

interface Post {
  id: string;
  content: string;
  mediaUrls: string[];
  status: string;
  scheduledAt: string | null;
  publishedAt: string | null;
  errorReason: string | null;
  createdAt: string;
  creator: { name: string | null; email: string; image: string | null };
  profiles: Array<{ id: string; platform: string; handle: string; name: string }>;
  approvalLogs: Array<{
    id: string;
    action: string;
    comment: string | null;
    createdAt: string;
    user: { name: string | null; image: string | null };
  }>;
}

interface PostsClientProps {
  initialPosts: Post[];
  currentUserRole: string;
}

export function PostsClient({ initialPosts, currentUserRole }: PostsClientProps) {
  const router = useRouter();
  const { openComposer, isOpen } = useComposer();
  
  const [posts, setPosts] = React.useState<Post[]>(initialPosts);
  const [activeTab, setActiveTab] = React.useState("ALL");
  const [reviewComments, setReviewComments] = React.useState<Record<string, string>>({});
  const [openCommentsId, setOpenCommentsId] = React.useState<string | null>(null);
  const [isActionLoading, setIsActionLoading] = React.useState<string | null>(null);

  // Sync posts when modal closes or page loads
  React.useEffect(() => {
    if (!isOpen) {
      fetch("/api/posts")
        .then((res) => res.json())
        .then((data) => setPosts(data))
        .catch(console.error);
    }
  }, [isOpen]);

  const handleApprove = async (postId: string) => {
    setIsActionLoading(postId);
    try {
      const response = await fetch(`/api/posts/${postId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment: `Approved by team (${currentUserRole.toLowerCase()})` }),
      });

      if (response.ok) {
        // Refresh local list
        const updated = await fetch("/api/posts").then((res) => res.json());
        setPosts(updated);
        router.refresh();
      }
    } catch (err) {
      console.error("Failed to approve", err);
    } finally {
      setIsActionLoading(null);
    }
  };

  const handleReject = async (postId: string) => {
    const comment = reviewComments[postId];
    if (!comment?.trim()) {
      alert("Please enter a changes-request comment.");
      return;
    }

    setIsActionLoading(postId);
    try {
      const response = await fetch(`/api/posts/${postId}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment }),
      });

      if (response.ok) {
        // Clear comment box
        setReviewComments((prev) => ({ ...prev, [postId]: "" }));
        // Refresh local list
        const updated = await fetch("/api/posts").then((res) => res.json());
        setPosts(updated);
        router.refresh();
      }
    } catch (err) {
      console.error("Failed to reject", err);
    } finally {
      setIsActionLoading(null);
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform.toUpperCase()) {
      case "FACEBOOK":
        return <FacebookIcon className="h-3.5 w-3.5" />;
      case "INSTAGRAM":
        return <InstagramIcon className="h-3.5 w-3.5" />;
      case "TWITTER":
        return <TwitterIcon className="h-3.5 w-3.5" />;
      case "LINKEDIN":
        return <LinkedinIcon className="h-3.5 w-3.5" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case "PUBLISHED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200/50";
      case "SCHEDULED":
        return "bg-blue-50 text-blue-700 border-blue-200/50";
      case "PENDING_APPROVAL":
        return "bg-amber-50 text-amber-700 border-amber-200/50";
      case "FAILED":
        return "bg-red-50 text-red-700 border-red-200/50";
      default: // DRAFT
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  // Filter posts based on active tab
  const filteredPosts = posts.filter((post) => {
    if (activeTab === "ALL") return true;
    if (activeTab === "DRAFT") return post.status === "DRAFT";
    if (activeTab === "PENDING") return post.status === "PENDING_APPROVAL";
    if (activeTab === "SCHEDULED") return post.status === "SCHEDULED";
    if (activeTab === "SENT_FAILED")
      return post.status === "PUBLISHED" || post.status === "FAILED";
    return true;
  });

  return (
    <div className="space-y-6">
      <Tabs defaultValue="ALL" onValueChange={setActiveTab}>
        <TabsList className="flex flex-wrap w-full md:w-auto h-auto justify-start">
          <TabsTrigger value="ALL">All Posts ({posts.length})</TabsTrigger>
          <TabsTrigger value="DRAFT">
            Drafts ({posts.filter((p) => p.status === "DRAFT").length})
          </TabsTrigger>
          <TabsTrigger value="PENDING">
            Awaiting Review ({posts.filter((p) => p.status === "PENDING_APPROVAL").length})
          </TabsTrigger>
          <TabsTrigger value="SCHEDULED">
            Scheduled ({posts.filter((p) => p.status === "SCHEDULED").length})
          </TabsTrigger>
          <TabsTrigger value="SENT_FAILED">
            Sent/Failed ({posts.filter((p) => ["PUBLISHED", "FAILED"].includes(p.status)).length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          {filteredPosts.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center shadow-xs">
              <Calendar className="h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-800">No Posts Found</p>
              <p className="text-xs text-slate-400 mt-1">
                There are no posts in the selected queue. Click &quot;New Post&quot; above to compose.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {filteredPosts.map((post) => (
                <Card key={post.id} className="border border-slate-200 bg-white shadow-xs rounded-xl overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      
                      {/* Left Block: Details & Message */}
                      <div className="flex-1 space-y-3 min-w-0">
                        {/* Status Label & Targets */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(post.status)}`}>
                            {post.status.replace("_", " ")}
                          </span>
                          
                          {/* Profiles badges */}
                          <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
                            {post.profiles.map((profile) => (
                              <span
                                key={profile.id}
                                className="inline-flex items-center gap-1 rounded bg-slate-50 border px-1.5 py-0.5 text-[10px] font-semibold text-slate-500"
                                title={profile.name}
                              >
                                {getPlatformIcon(profile.platform)}
                                <span>{profile.handle}</span>
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Message content */}
                        <p className="text-slate-800 text-sm md:text-base whitespace-pre-wrap font-medium">
                          {post.content || <span className="text-slate-400 italic">No text content</span>}
                        </p>

                        {/* Media Grid */}
                        {post.mediaUrls.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {post.mediaUrls.map((url, idx) => (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                key={idx}
                                src={url}
                                alt="Attachment"
                                className="h-24 w-24 object-cover rounded-lg border border-slate-100 shadow-2xs"
                              />
                            ))}
                          </div>
                        )}

                        {/* Error box if failed */}
                        {post.status === "FAILED" && post.errorReason && (
                          <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-600 border border-red-200">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            <span>{post.errorReason}</span>
                          </div>
                        )}

                        {/* Footer details: Creator & Dates */}
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs text-slate-400 font-medium border-t border-slate-50 mt-4">
                          <div className="flex items-center gap-1.5">
                            <Avatar
                              src={post.creator.image}
                              alt={post.creator.name || "User"}
                              fallback={post.creator.name || "BF"}
                              className="h-5 w-5"
                            />
                            <span>Created by {post.creator.name || post.creator.email}</span>
                          </div>
                          
                          {post.scheduledAt && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              <span>Scheduled for {new Date(post.scheduledAt).toLocaleString()}</span>
                            </div>
                          )}

                          {post.publishedAt && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              <span>Published on {new Date(post.publishedAt).toLocaleString()}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right Block: Edit Button or Approvals */}
                      <div className="flex flex-col justify-between items-end gap-3 self-stretch shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openComposer(post.id)}
                          className="font-semibold text-slate-600 hover:text-primary cursor-pointer self-end"
                        >
                          <Edit2 className="h-3.5 w-3.5 mr-1" />
                          <span>Edit Post</span>
                        </Button>

                        {/* Comments Toggle */}
                        {post.approvalLogs.length > 0 && (
                          <button
                            onClick={() => setOpenCommentsId(openCommentsId === post.id ? null : post.id)}
                            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 font-semibold mt-auto cursor-pointer"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            <span>History ({post.approvalLogs.length})</span>
                            {openCommentsId === post.id ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Historical logs display */}
                    {openCommentsId === post.id && post.approvalLogs.length > 0 && (
                      <div className="mt-4 border-t border-slate-100 pt-4 space-y-2 bg-slate-50/50 rounded-lg p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Review Timeline</p>
                        {post.approvalLogs.map((log) => (
                          <div key={log.id} className="flex gap-2 text-xs text-slate-600">
                            <Avatar src={log.user.image} fallback={log.user.name || "U"} className="h-4.5 w-4.5" />
                            <div className="flex-1">
                              <p className="font-semibold text-slate-700">
                                {log.user.name || "Reviewer"}{" "}
                                <span className={`text-[10px] px-1 rounded ml-1 font-bold ${
                                  log.action === "APPROVE" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                                }`}>
                                  {log.action}D
                                </span>
                              </p>
                              {log.comment && <p className="text-slate-500 italic mt-0.5">&quot;{log.comment}&quot;</p>}
                              <p className="text-[9px] text-slate-400 mt-0.5">{new Date(log.createdAt).toLocaleString()}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Approval Action Block */}
                    {post.status === "PENDING_APPROVAL" && (
                      <div className="mt-4 border-t border-slate-100 pt-4 space-y-3">
                        <div className="rounded-xl border border-amber-200/50 bg-amber-50/20 p-4">
                          <p className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Team Approvals workflow</p>
                          <div className="flex flex-col sm:flex-row items-center gap-3">
                            {/* Rejection comment text input */}
                            <Textarea
                              placeholder="Type review notes here if requesting changes..."
                              value={reviewComments[post.id] || ""}
                              onChange={(e) =>
                                setReviewComments((prev) => ({ ...prev, [post.id]: e.target.value }))
                              }
                              disabled={isActionLoading === post.id}
                              className="text-xs resize-none bg-white min-h-[50px] flex-1"
                              rows={2}
                            />

                            <div className="flex gap-2 shrink-0">
                              <Button
                                onClick={() => handleReject(post.id)}
                                variant="outline"
                                size="sm"
                                disabled={isActionLoading === post.id}
                                className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200/50 font-semibold cursor-pointer"
                              >
                                <ThumbsDown className="h-3.5 w-3.5 mr-1" />
                                <span>Request Changes</span>
                              </Button>
                              <Button
                                onClick={() => handleApprove(post.id)}
                                variant="accent"
                                size="sm"
                                disabled={isActionLoading === post.id}
                                className="font-semibold cursor-pointer"
                              >
                                <ThumbsUp className="h-3.5 w-3.5 mr-1" />
                                <span>Approve Queue</span>
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
