"use client";

import * as React from "react";

interface SocialProfile {
  id: string;
  platform: string;
  name: string;
  handle: string;
  avatarUrl: string | null;
}

interface ComposerContextType {
  isOpen: boolean;
  editPostId: string | null;
  defaultDate: Date | null;
  openComposer: (postId?: string | null, defaultDate?: Date | null) => void;
  closeComposer: () => void;
  profiles: SocialProfile[];
  refreshData: () => void;
}

const ComposerContext = React.createContext<ComposerContextType | null>(null);

export function useComposer() {
  const context = React.useContext(ComposerContext);
  if (!context) {
    throw new Error("useComposer must be used within a ComposerProvider");
  }
  return context;
}

export function ComposerProvider({
  children,
  profiles = [],
}: {
  children: React.ReactNode;
  profiles: SocialProfile[];
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [editPostId, setEditPostId] = React.useState<string | null>(null);
  const [defaultDate, setDefaultDate] = React.useState<Date | null>(null);
  const [refreshTrigger, setRefreshTrigger] = React.useState(0);

  const openComposer = React.useCallback((postId: string | null = null, date: Date | null = null) => {
    setEditPostId(postId);
    setDefaultDate(date);
    setIsOpen(true);
  }, []);

  const closeComposer = React.useCallback(() => {
    setEditPostId(null);
    setDefaultDate(null);
    setIsOpen(false);
  }, []);

  const refreshData = React.useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  return (
    <ComposerContext.Provider
      value={{
        isOpen,
        editPostId,
        defaultDate,
        openComposer,
        closeComposer,
        profiles,
        refreshData,
      }}
    >
      {children}
      {/* Dynamic refresh anchor to trigger client routers to update */}
      <span className="hidden" data-refresh={refreshTrigger} />
    </ComposerContext.Provider>
  );
}

