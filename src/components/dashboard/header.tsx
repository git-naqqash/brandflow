"use client";

import * as React from "react";
import { Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TwitterIcon, FacebookIcon, InstagramIcon, LinkedinIcon } from "@/components/shared/icons";

interface SocialProfile {
  id: string;
  platform: string;
  name: string;
  handle: string;
}

interface HeaderProps {
  title: string;
  connectedProfiles: SocialProfile[];
  onComposeClick: () => void;
}

export function Header({ title, connectedProfiles, onComposeClick }: HeaderProps) {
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

  const getPlatformColor = (platform: string) => {
    switch (platform.toUpperCase()) {
      case "FACEBOOK":
        return "bg-blue-50 text-blue-600 hover:bg-blue-100 border-blue-200/50";
      case "INSTAGRAM":
        return "bg-pink-50 text-pink-600 hover:bg-pink-100 border-pink-200/50";
      case "TWITTER":
        return "bg-sky-50 text-sky-600 hover:bg-sky-100 border-sky-200/50";
      case "LINKEDIN":
        return "bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border-indigo-200/50";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
      <div className="flex items-center gap-4">
        {/* Page Title */}
        <h1 className="text-lg font-bold text-slate-800 tracking-tight sm:text-xl md:text-2xl">
          {title}
        </h1>
        
        {/* Connected Channels Indicators (Desktop only) */}
        <div className="hidden items-center gap-1.5 border-l border-slate-200 pl-4 md:flex">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
            Channels:
          </span>
          {connectedProfiles.length === 0 ? (
            <span className="text-xs font-medium text-slate-400 bg-slate-50 border border-dashed rounded-full px-2.5 py-0.5">
              None connected
            </span>
          ) : (
            <div className="flex items-center gap-1">
              {connectedProfiles.map((profile) => (
                <div
                  key={profile.id}
                  className={`flex items-center gap-1 border rounded-full px-2 py-0.5 text-xs font-semibold shadow-2xs transition-colors duration-150 cursor-help ${getPlatformColor(
                    profile.platform
                  )}`}
                  title={`${profile.name} (${profile.handle})`}
                >
                  {getPlatformIcon(profile.platform)}
                  <span className="max-w-[70px] truncate text-[10px]">
                    {profile.handle}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Quick Tips or Pro badge */}
        <div className="hidden lg:flex items-center gap-1.5 bg-accent/5 text-accent border border-accent/10 px-3 py-1 rounded-full text-xs font-semibold">
          <Sparkles className="h-3.5 w-3.5 fill-accent/10" />
          <span>Professional Plan</span>
        </div>

        {/* Global Compose Button */}
        <Button
          onClick={onComposeClick}
          variant="accent"
          size="sm"
          className="font-semibold flex items-center gap-1.5 shadow-sm shadow-accent/20"
        >
          <Plus className="h-4 w-4" />
          <span>New Post</span>
        </Button>
      </div>
    </header>
  );
}
