"use client";

import * as React from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Doc } from "@/convex/_generated/dataModel";

interface AppContextValue {
  appId: Id<"apps">;
  app: Doc<"apps"> | null | undefined;
}

const AppContext = React.createContext<AppContextValue | null>(null);

export function AppProvider({
  appId,
  children,
}: {
  appId: Id<"apps">;
  children: React.ReactNode;
}) {
  const app = useQuery(api.apps.getApp, { appId });

  return (
    <AppContext.Provider value={{ appId, app }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = React.useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
