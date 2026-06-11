"use client";

import * as React from "react";
import { Send, MessageSquare, AlertCircle, HelpCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { TwitterIcon, FacebookIcon, InstagramIcon, LinkedinIcon } from "@/components/shared/icons";

interface Message {
  id: string;
  sender: string;
  content: string;
  createdAt: string;
}

interface Thread {
  id: string;
  platform: string;
  senderName: string;
  senderHandle: string;
  senderAvatar: string | null;
  lastMessage: string;
  updatedAt: string;
  messages: Message[];
}

interface InboxClientProps {
  initialThreads: Thread[];
}

export function InboxClient({ initialThreads }: InboxClientProps) {
  const [threads, setThreads] = React.useState<Thread[]>(initialThreads);
  const [activeThreadId, setActiveThreadId] = React.useState<string | null>(
    initialThreads.length > 0 ? initialThreads[0].id : null
  );
  const [replyContent, setReplyContent] = React.useState("");
  const [isSending, setIsSending] = React.useState(false);

  const activeThread = threads.find((t) => t.id === activeThreadId);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat on thread switch or new message
  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeThreadId, activeThread?.messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim() || !activeThreadId) return;

    setIsSending(true);
    const messageText = replyContent.trim();

    try {
      const response = await fetch(`/api/inbox/${activeThreadId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: messageText }),
      });

      if (response.ok) {
        const newMessage = await response.json();
        
        // Update local thread messages immediately
        setThreads((prevThreads) =>
          prevThreads.map((thread) => {
            if (thread.id === activeThreadId) {
              return {
                ...thread,
                lastMessage: messageText,
                messages: [...thread.messages, {
                  ...newMessage,
                  createdAt: new Date().toISOString()
                }],
              };
            }
            return thread;
          })
        );
        
        setReplyContent("");
      }
    } catch (err) {
      console.error("Failed to send message", err);
    } finally {
      setIsSending(false);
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
        return <HelpCircle className="h-3.5 w-3.5" />;
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform.toUpperCase()) {
      case "FACEBOOK":
        return "bg-blue-600 text-white";
      case "INSTAGRAM":
        return "bg-pink-600 text-white";
      case "TWITTER":
        return "bg-black text-white";
      case "LINKEDIN":
        return "bg-indigo-700 text-white";
      default:
        return "bg-slate-500 text-white";
    }
  };

  if (threads.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-white">
        <MessageSquare className="h-10 w-10 text-slate-300" />
        <p className="mt-3 text-sm font-semibold text-slate-800">Your Inbox is Empty</p>
        <p className="text-xs text-slate-400 max-w-xs mt-1">
          Once you link social profiles, customer direct messages and comments will flow into this dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 divide-x divide-slate-200">
      
      {/* Conversations List Sidebar */}
      <div className="w-80 shrink-0 overflow-y-auto flex flex-col bg-slate-50/20">
        <div className="p-4 border-b border-slate-100 bg-white">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Conversations</p>
        </div>
        <div className="divide-y divide-slate-100 flex-1">
          {threads.map((thread) => {
            const isActive = thread.id === activeThreadId;
            return (
              <div
                key={thread.id}
                onClick={() => setActiveThreadId(thread.id)}
                className={cn(
                  "p-4 flex gap-3 cursor-pointer transition-colors duration-150 relative",
                  isActive ? "bg-slate-100/60 font-semibold" : "hover:bg-slate-50/50 bg-white"
                )}
              >
                <div className="relative shrink-0">
                  <Avatar
                    src={thread.senderAvatar}
                    alt={thread.senderName}
                    fallback={thread.senderName}
                    className="h-10 w-10"
                  />
                  <span className={`absolute -bottom-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-white p-0.5 text-[8px] ${getPlatformColor(
                    thread.platform
                  )}`}>
                    {getPlatformIcon(thread.platform)}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <p className="truncate text-xs font-bold text-slate-800">{thread.senderName}</p>
                    <span className="text-[10px] text-slate-400">
                      {new Date(thread.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="truncate text-xs text-slate-400 font-medium mt-0.5">{thread.senderHandle}</p>
                  <p className="truncate text-xs text-slate-500 font-normal mt-1 leading-relaxed">{thread.lastMessage}</p>
                </div>
                {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Chat Pane */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {activeThread ? (
          <>
            {/* Chat Pane Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar
                  src={activeThread.senderAvatar}
                  alt={activeThread.senderName}
                  fallback={activeThread.senderName}
                  className="h-10 w-10"
                />
                <div>
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <span>{activeThread.senderName}</span>
                    <span className={cn(
                      "inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold uppercase border",
                      activeThread.platform.toUpperCase() === "FACEBOOK" ? "bg-blue-50 text-blue-600 border-blue-100" :
                      activeThread.platform.toUpperCase() === "INSTAGRAM" ? "bg-pink-50 text-pink-600 border-pink-100" :
                      activeThread.platform.toUpperCase() === "TWITTER" ? "bg-slate-50 text-slate-800 border-slate-200" :
                      "bg-indigo-50 text-indigo-600 border-indigo-100"
                    )}>
                      {activeThread.platform}
                    </span>
                  </h4>
                  <p className="text-xs text-slate-400 font-semibold">{activeThread.senderHandle}</p>
                </div>
              </div>
            </div>

            {/* Chat Bubbles Scroll Pane */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/20">
              {activeThread.messages.map((message) => {
                const isUser = message.sender === "USER";
                return (
                  <div
                    key={message.id}
                    className={cn(
                      "flex w-full items-end gap-2",
                      isUser ? "justify-end" : "justify-start"
                    )}
                  >
                    {!isUser && (
                      <Avatar
                        src={activeThread.senderAvatar}
                        alt={activeThread.senderName}
                        fallback={activeThread.senderName}
                        className="h-6 w-6 shrink-0"
                      />
                    )}
                    <div
                      className={cn(
                        "max-w-[70%] rounded-2xl px-4 py-2 text-xs leading-relaxed shadow-3xs",
                        isUser
                          ? "bg-primary text-white rounded-br-none"
                          : "bg-slate-100 text-slate-800 rounded-bl-none"
                      )}
                    >
                      <p className="font-medium">{message.content}</p>
                      <span className="block text-[8px] opacity-60 text-right mt-1 font-mono">
                        {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reply Footer Box */}
            <div className="p-4 border-t border-slate-200 bg-white">
              <form onSubmit={handleSend} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder={`Write your reply as ${activeThread.platform}...`}
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  disabled={isSending}
                  className="flex h-10 flex-1 rounded-lg border border-slate-200 bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 focus:border-accent"
                />
                <Button type="submit" variant="accent" size="icon" disabled={isSending || !replyContent.trim()} className="h-10 w-10 shrink-0 cursor-pointer">
                  {isSending ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <Send className="h-4.5 w-4.5" />}
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            Select a thread to view comments.
          </div>
        )}
      </div>

    </div>
  );
}
