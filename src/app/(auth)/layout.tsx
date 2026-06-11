import * as React from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center justify-center">
          <div className="flex items-center gap-2 mb-2">
            {/* Custom BrandFlow Logo Icon */}
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-white font-bold text-xl shadow-md shadow-accent/20">
              B
            </span>
            <span className="text-2xl font-bold tracking-tight text-primary">
              Brand<span className="text-accent">Flow</span>
            </span>
          </div>
          <p className="text-sm text-slate-500 font-medium">
            Streamlined Social Media Management
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
