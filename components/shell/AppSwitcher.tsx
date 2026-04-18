"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, PlusCircle, Check } from "lucide-react";

export function AppSwitcher({ appId }: { appId: Id<"apps"> }) {
  const apps = useQuery(api.apps.getUserApps);
  const currentApp = apps?.find((a) => a._id === appId);
  const router = useRouter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-gray-200 shadow-soft text-sm font-body font-medium text-gray-800 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400 max-w-[200px]">
          <span className="truncate">{currentApp?.name ?? "Loading..."}</span>
          <ChevronDown className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {apps && apps.length > 0 && (
          <>
            <DropdownMenuLabel>Your apps</DropdownMenuLabel>
            {apps.map((app) => (
              <DropdownMenuItem
                key={app._id}
                onClick={() => router.push(`/app/${app._id}/prd`)}
                className="gap-2"
              >
                {app._id === appId && (
                  <Check className="w-3.5 h-3.5 text-gray-900" />
                )}
                <span className={app._id !== appId ? "ml-5" : ""}>{app.name}</span>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem asChild>
          <Link href="/new-app" className="gap-2">
            <PlusCircle className="w-3.5 h-3.5" />
            New app
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
