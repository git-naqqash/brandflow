"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  parseISO,
} from "date-fns";
import { ChevronLeft, ChevronRight, Plus, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useComposer } from "@/components/posts/composer-context";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TwitterIcon, FacebookIcon, InstagramIcon, LinkedinIcon } from "@/components/shared/icons";

interface Post {
  id: string;
  content: string;
  status: string;
  scheduledAt: string | null;
  publishedAt: string | null;
  mediaUrls: string[];
  createdAt: string;
  profiles: Array<{ id: string; platform: string; handle: string; name: string }>;
}

interface CalendarClientProps {
  initialPosts: Post[];
}

export function CalendarClient({ initialPosts }: CalendarClientProps) {
  const router = useRouter();
  const { openComposer, isOpen } = useComposer();
  const [currentMonth, setCurrentMonth] = React.useState(new Date());
  const [posts, setPosts] = React.useState<Post[]>(initialPosts);

  // Sync posts if they are updated in the database
  React.useEffect(() => {
    // If modal is open, we don't overwrite user changes, but on close we reload
    if (!isOpen) {
      fetch("/api/posts")
        .then((res) => res.json())
        .then((data) => setPosts(data))
        .catch(console.error);
    }
  }, [isOpen]);

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const handleToday = () => setCurrentMonth(new Date());

  // Construct month interval
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const getPlatformIcon = (platform: string) => {
    switch (platform.toUpperCase()) {
      case "FACEBOOK":
        return <FacebookIcon className="h-3 w-3" />;
      case "INSTAGRAM":
        return <InstagramIcon className="h-3 w-3" />;
      case "TWITTER":
        return <TwitterIcon className="h-3 w-3" />;
      case "LINKEDIN":
        return <LinkedinIcon className="h-3 w-3" />;
      default:
        return <HelpCircle className="h-3 w-3" />;
    }
  };

  const getStatusClasses = (status: string) => {
    switch (status.toUpperCase()) {
      case "PUBLISHED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200/50 hover:bg-emerald-100";
      case "SCHEDULED":
        return "bg-blue-50 text-blue-700 border-blue-200/50 hover:bg-blue-100";
      case "PENDING_APPROVAL":
        return "bg-amber-50 text-amber-700 border-amber-200/50 hover:bg-amber-100";
      case "FAILED":
        return "bg-red-50 text-red-700 border-red-200/50 hover:bg-red-100";
      default: // DRAFT
        return "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100";
    }
  };

  return (
    <Card className="border border-slate-200 bg-white shadow-sm rounded-2xl overflow-hidden">
      {/* Calendar Header Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-bold text-slate-800">
            {format(currentMonth, "MMMM yyyy")}
          </h3>
          <span className="text-xs text-slate-400 font-semibold px-2 py-0.5 rounded bg-slate-50 border">
            {posts.length} queued posts
          </span>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" onClick={handleToday} className="font-semibold cursor-pointer">
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={handlePrevMonth} className="h-9 w-9 cursor-pointer">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={handleNextMonth} className="h-9 w-9 cursor-pointer">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <CardContent className="p-0">
        {/* Week Days Headers */}
        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/50 text-center text-xs font-semibold text-slate-500 py-3 uppercase tracking-wider">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Calendar Days Grid */}
        <div className="grid grid-cols-7 bg-slate-100/50 gap-px">
          {days.map((day, dayIdx) => {
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isToday = isSameDay(day, new Date());
            
            // Get posts for this specific day
            const dayPosts = posts.filter((post) => {
              const dateStr = post.scheduledAt || post.publishedAt || post.createdAt;
              if (!dateStr) return false;
              return isSameDay(parseISO(dateStr), day);
            });

            return (
              <div
                key={day.toString()}
                className={cn(
                  "relative min-h-[120px] bg-white p-2 transition-colors hover:bg-slate-50/30 flex flex-col justify-between group",
                  !isCurrentMonth && "bg-slate-50/50 text-slate-400"
                )}
              >
                {/* Day Header */}
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold font-mono",
                      isToday && "bg-accent text-white",
                      !isToday && isCurrentMonth && "text-slate-700",
                      !isToday && !isCurrentMonth && "text-slate-400"
                    )}
                  >
                    {format(day, "d")}
                  </span>

                  {/* Hover day scheduling trigger */}
                  {isCurrentMonth && (
                    <button
                      onClick={() => openComposer(null, day)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-slate-100 text-slate-400 hover:text-accent cursor-pointer"
                      title="Schedule post on this day"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Day Posts List */}
                <div className="flex-1 mt-1.5 space-y-1 overflow-y-auto max-h-[85px] no-scrollbar">
                  {dayPosts.map((post) => (
                    <div
                      key={post.id}
                      onClick={(e) => {
                        e.stopPropagation(); // Avoid day block click handler
                        openComposer(post.id);
                      }}
                      className={cn(
                        "flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold transition-all shadow-3xs cursor-pointer truncate",
                        getStatusClasses(post.status)
                      )}
                      title={post.content || "[Media Post]"}
                    >
                      <span className="flex items-center gap-0.5 shrink-0">
                        {post.profiles.slice(0, 2).map((profile) => (
                          <span key={profile.id} className="text-slate-500">
                            {getPlatformIcon(profile.platform)}
                          </span>
                        ))}
                      </span>
                      <span className="truncate flex-1">
                        {post.content || "[Photo post]"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
