"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Calendar,
  FileText,
  Share2,
  MessageSquare,
  Search,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { WorkspaceSwitcher } from "./workspace-switcher";

interface SidebarProps {
  workspaces: Array<{ id: string; name: string }>;
  activeWorkspaceId: string;
  user: { name?: string | null; email?: string | null; image?: string | null };
}

export function Sidebar({ workspaces, activeWorkspaceId, user }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(true);

  const navItems = [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Calendar", href: "/dashboard/calendar", icon: Calendar },
    { label: "Posts Queue", href: "/dashboard/posts", icon: FileText },
    { label: "Social Accounts", href: "/dashboard/profiles", icon: Share2 },
    { label: "Social Inbox", href: "/dashboard/inbox", icon: MessageSquare },
    { label: "Brand Monitoring", href: "/dashboard/monitoring", icon: Search },
    { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <>
      {/* Mobile top bar when sidebar is closed */}
      <div className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded bg-accent text-white font-bold text-lg">
            B
          </span>
          <span className="text-lg font-bold tracking-tight text-primary">
            BrandFlow
          </span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Sidebar background overlay for mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Actual Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:static lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header / Brand */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded bg-accent text-white font-bold text-lg shadow-sm">
              B
            </span>
            <span className="text-xl font-bold tracking-tight text-primary">
              Brand<span className="text-accent">Flow</span>
            </span>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 lg:hidden cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        {/* Workspace Switcher */}
        <div className="p-4 border-b border-slate-50">
          <WorkspaceSwitcher workspaces={workspaces} activeId={activeWorkspaceId} />
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-4 py-4 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-slate-50 text-primary border-r-4 border-accent font-semibold"
                    : "text-slate-500 hover:bg-slate-50/70 hover:text-slate-950"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    isActive ? "text-accent" : "text-slate-400 group-hover:text-slate-500"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Profile / Footer */}
        <div className="border-t border-slate-100 p-4 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <Avatar
              src={user.image}
              alt={user.name || "User"}
              fallback={user.name || "BF"}
              className="h-9 w-9 ring-2 ring-slate-100"
            />
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {user.name || "BrandFlow User"}
              </p>
              <p className="truncate text-xs text-slate-400">
                {user.email}
              </p>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
