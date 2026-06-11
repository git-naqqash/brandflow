"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useComposer } from "@/components/posts/composer-context";

export default function NewPostPage() {
  const router = useRouter();
  const { openComposer, isOpen } = useComposer();
  const [hasOpened, setHasOpened] = React.useState(false);

  React.useEffect(() => {
    openComposer(null);
    setHasOpened(true);
  }, [openComposer]);

  React.useEffect(() => {
    if (hasOpened && !isOpen) {
      router.push("/dashboard/posts");
    }
  }, [isOpen, hasOpened, router]);

  return (
    <div className="flex h-[50vh] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center shadow-xs">
      <div className="animate-pulse text-sm font-semibold text-slate-500">
        Opening Post Composer...
      </div>
    </div>
  );
}
