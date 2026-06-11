"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, Globe, MessageCircle, AlertCircle, Plus, ExternalLink, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TwitterIcon } from "@/components/shared/icons";

interface Mention {
  id: string;
  keyword: string;
  source: string;
  title: string;
  snippet: string;
  url: string | null;
  sentiment: string;
  publishedAt: string;
}

interface MonitoringClientProps {
  initialMentions: Mention[];
}

export function MonitoringClient({ initialMentions }: MonitoringClientProps) {
  const router = useRouter();
  const [mentions, setMentions] = React.useState<Mention[]>(initialMentions);
  const [keywordInput, setKeywordInput] = React.useState("");
  const [isAdding, setIsAdding] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [sentimentFilter, setSentimentFilter] = React.useState("ALL");

  React.useEffect(() => {
    setMentions(initialMentions);
  }, [initialMentions]);

  const positiveCount = mentions.filter((m) => m.sentiment === "POSITIVE").length;
  const neutralCount = mentions.filter((m) => m.sentiment === "NEUTRAL").length;
  const negativeCount = mentions.filter((m) => m.sentiment === "NEGATIVE").length;

  const handleAddKeyword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keywordInput.trim()) return;

    setIsAdding(true);
    setError(null);

    try {
      const response = await fetch("/api/monitoring", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: keywordInput.trim() }),
      });

      if (response.ok) {
        setKeywordInput("");
        // Refresh server lists
        const res = await fetch(`/api/posts`); // We'll trigger a full route refresh
        router.refresh();
        // Wait a second for background seeding, then fetch fresh monitoring mentions
        const updated = await fetch(window.location.pathname);
        router.refresh();
      } else {
        const data = await response.json();
        setError(data.error || "Failed to add keyword.");
      }
    } catch (err) {
      setError("An unexpected network error occurred.");
    } finally {
      setIsAdding(false);
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source.toLowerCase()) {
      case "twitter":
        return <TwitterIcon className="h-4 w-4 text-sky-500 animate-pulse" />;
      case "reddit":
        return <MessageCircle className="h-4 w-4 text-orange-500" />;
      default:
        return <Globe className="h-4 w-4 text-slate-500" />;
    }
  };

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment.toUpperCase()) {
      case "POSITIVE":
        return "bg-emerald-50 text-emerald-700 border-emerald-200/50";
      case "NEGATIVE":
        return "bg-red-50 text-red-700 border-red-200/50";
      default: // NEUTRAL
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  const filteredMentions = mentions.filter((mention) => {
    if (sentimentFilter === "ALL") return true;
    return mention.sentiment === sentimentFilter;
  });

  // Highlight keywords in the snippets
  const renderHighlightedSnippet = (snippet: string, keyword: string) => {
    if (!keyword) return snippet;
    const regex = new RegExp(`(${keyword})`, "gi");
    const parts = snippet.split(regex);
    return parts.map((part, index) =>
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-100 text-slate-900 font-bold px-0.5 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Search & Statistics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Keyword Creator Box */}
        <Card className="border border-slate-200 bg-white shadow-xs rounded-xl lg:col-span-2">
          <CardContent className="p-5 space-y-4">
            <div>
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Search className="h-4 w-4 text-accent" />
                <span>Track New Keyword</span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">Add a brand name, keyword, or competitor to start scanning.</p>
            </div>

            <form onSubmit={handleAddKeyword} className="flex gap-2">
              <Input
                type="text"
                placeholder="e.g. Acme Corp, RADAAR alternative"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                disabled={isAdding}
                required
              />
              <Button type="submit" variant="accent" disabled={isAdding} className="font-semibold shrink-0 cursor-pointer">
                {isAdding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4 mr-1" />}
                <span>Track</span>
              </Button>
            </form>

            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-600 border border-red-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sentiment Overview Grid */}
        <Card className="border border-slate-200 bg-white shadow-xs rounded-xl">
          <CardContent className="p-5 flex flex-col justify-between h-full space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Sentiment Distribution</h4>
            
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-emerald-50/50 border border-emerald-100/50 p-2.5 rounded-lg">
                <p className="text-xs font-bold text-emerald-700">Positive</p>
                <p className="text-xl font-bold text-emerald-900 mt-1 font-mono">{positiveCount}</p>
              </div>
              <div className="bg-slate-50/80 border border-slate-100 p-2.5 rounded-lg">
                <p className="text-xs font-bold text-slate-600">Neutral</p>
                <p className="text-xl font-bold text-slate-900 mt-1 font-mono">{neutralCount}</p>
              </div>
              <div className="bg-red-50/50 border border-red-100/50 p-2.5 rounded-lg">
                <p className="text-xs font-bold text-red-700">Negative</p>
                <p className="text-xl font-bold text-red-900 mt-1 font-mono">{negativeCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex justify-between items-center border-b border-slate-200 pb-2">
        <div className="flex gap-1">
          {["ALL", "POSITIVE", "NEUTRAL", "NEGATIVE"].map((filter) => (
            <button
              key={filter}
              onClick={() => setSentimentFilter(filter)}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-lg border transition-all duration-150 cursor-pointer select-none",
                sentimentFilter === filter
                  ? "bg-slate-900 border-slate-900 text-white"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              )}
            >
              {filter.replace("_", " ")}
            </button>
          ))}
        </div>
        
        <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
          Found {filteredMentions.length} mentions
        </span>
      </div>

      {/* Mentions feed */}
      {filteredMentions.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center shadow-xs">
          <Sparkles className="h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-semibold text-slate-800">No Mentions Found</p>
          <p className="text-xs text-slate-400 mt-1">
            There are no mentions matching the selected sentiment filter query.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredMentions.map((mention) => (
            <Card key={mention.id} className="border border-slate-200 bg-white shadow-xs rounded-xl overflow-hidden hover:shadow-md transition-shadow">
              <CardContent className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 flex-1 min-w-0">
                  
                  {/* Mention Meta Header */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
                      {getSourceIcon(mention.source)}
                      <span>{mention.source}</span>
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="font-semibold text-slate-400">Keyword: <code className="bg-slate-50 px-1 rounded text-slate-600 font-mono text-[10px]">{mention.keyword}</code></span>
                    <span className="text-slate-300">•</span>
                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${getSentimentBadge(mention.sentiment)}`}>
                      {mention.sentiment}
                    </span>
                  </div>

                  {/* Mention Title & Snippet */}
                  <h4 className="text-sm font-bold text-slate-800 leading-tight">
                    {mention.title}
                  </h4>
                  <p className="text-slate-600 text-xs md:text-sm leading-relaxed font-medium">
                    &quot;{renderHighlightedSnippet(mention.snippet, mention.keyword)}&quot;
                  </p>
                  
                  {/* Date details */}
                  <p className="text-[10px] text-slate-400 font-semibold mt-1">
                    Published: {new Date(mention.publishedAt).toLocaleString()}
                  </p>
                </div>

                {/* External Link */}
                {mention.url && (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="font-semibold text-xs text-slate-600 border-slate-200 hover:text-primary shrink-0 self-end sm:self-start cursor-pointer"
                  >
                    <a href={mention.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
                      <span>View Mention</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
