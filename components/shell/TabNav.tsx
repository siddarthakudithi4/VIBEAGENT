"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Id } from "@/convex/_generated/dataModel";

const TABS = [
  { label: "PRD", slug: "prd" },
  { label: "Stack", slug: "stack" },
  { label: "Knowledge", slug: "knowledge" },
  { label: "Features", slug: "features" },
];

export function TabNav({ appId }: { appId: Id<"apps"> }) {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1">
      {TABS.map((tab) => {
        const href = `/app/${appId}/${tab.slug}`;
        const isActive = pathname.startsWith(href.replace(/\/$/, ""));
        return (
          <Link
            key={tab.slug}
            href={href}
            className={cn(
              "px-4 py-1.5 rounded-xl text-sm font-body font-medium transition-colors",
              isActive
                ? "bg-gray-900 text-white"
                : "text-gray-500 hover:text-gray-800 hover:bg-gray-100"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
