"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/dashboard/header";
import { useComposer } from "@/components/posts/composer-context";

interface HeaderTriggerProps {
  connectedProfiles: Array<{
    id: string;
    platform: string;
    name: string;
    handle: string;
    avatarUrl: string | null;
  }>;
}

export function HeaderTrigger({ connectedProfiles }: HeaderTriggerProps) {
  const pathname = usePathname();
  const { openComposer } = useComposer();

  const getPageTitle = (path: string) => {
    if (path === "/dashboard") return "Brand Overview";
    if (path.startsWith("/dashboard/calendar")) return "Content Calendar";
    if (path.startsWith("/dashboard/posts")) return "Posts Queue";
    if (path.startsWith("/dashboard/profiles")) return "Connected Accounts";
    if (path.startsWith("/dashboard/inbox")) return "Social Inbox";
    if (path.startsWith("/dashboard/monitoring")) return "Brand Listening";
    if (path.startsWith("/dashboard/analytics")) return "Performance Analytics";
    if (path.startsWith("/dashboard/settings")) return "Workspace Settings";
    return "BrandFlow Dashboard";
  };

  return (
    <Header
      title={getPageTitle(pathname)}
      connectedProfiles={connectedProfiles}
      onComposeClick={() => openComposer(null)}
    />
  );
}
