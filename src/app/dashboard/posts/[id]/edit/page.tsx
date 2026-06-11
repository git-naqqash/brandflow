"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useComposer } from "@/components/posts/composer-context";

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default function EditPostPage({ params }: EditPostPageProps) {
  const router = useRouter();
  const { openComposer, isOpen } = useComposer();
  const [hasOpened, setHasOpened] = React.useState(false);
  const resolvedParams = React.use(params);

  React.useEffect(() => {
    if (resolvedParams.id) {
      openComposer(resolvedParams.id);
      setHasOpened(true);
    }
  }, [openComposer, resolvedParams.id]);

  React.useEffect(() => {
    if (hasOpened && !isOpen) {
      router.push("/dashboard/posts");
    }
  }, [isOpen, hasOpened, router]);

  return (
    <div className="flex h-[50vh] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center shadow-xs">
      <div className="animate-pulse text-sm font-semibold text-slate-500">
        Loading post and opening editor...
      </div>
    </div>
  );
}
