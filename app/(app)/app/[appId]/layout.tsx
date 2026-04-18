import { Id } from "@/convex/_generated/dataModel";
import { AppProvider } from "@/components/shell/AppContext";
import { TabNav } from "@/components/shell/TabNav";
import { AppSwitcher } from "@/components/shell/AppSwitcher";
import { AIChatPanel } from "@/components/shell/AIChatPanel";
import { UserButton } from "@clerk/nextjs";

export default async function AppLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ appId: string }>;
}) {
  const { appId: rawAppId } = await params;
  const appId = rawAppId as Id<"apps">;

  return (
    <AppProvider appId={appId}>
      <div className="h-screen flex flex-col overflow-hidden bg-white">
        {/* Top Navigation Bar */}
        <header className="h-14 flex items-center justify-between px-4 border-b border-gray-100 bg-white flex-shrink-0 z-10">
          {/* Left: logo */}
          <div className="w-36 flex items-center">
            <span className="text-base font-heading font-medium text-gray-900">VibeAgent</span>
          </div>

          {/* Centre: Tab nav */}
          <div className="flex-1 flex justify-center">
            <TabNav appId={appId} />
          </div>

          {/* Right: App switcher + profile */}
          <div className="w-36 flex items-center justify-end gap-3">
            <AppSwitcher appId={appId} />
            <UserButton />
          </div>
        </header>

        {/* Main content area */}
        <div className="flex flex-1 overflow-hidden">
          {/* AI Chat Panel */}
          <AIChatPanel />

          {/* Page content */}
          <main className="flex-1 overflow-auto bg-surface-subtle">
            {children}
          </main>
        </div>
      </div>
    </AppProvider>
  );
}
