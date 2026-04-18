"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Globe, Smartphone, Monitor, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StackFieldInput } from "@/components/wizard/StackFieldInput";
import { cn } from "@/lib/utils";

type AppType = "web" | "mobile" | "desktop";

interface StackState {
  builder: string[];
  frontend: string[];
  backend: string[];
  database: string[];
  authentication: string[];
  apis: string[];
}

const STACK_OPTIONS = {
  builder: ["Lovable", "Bolt", "Replit", "Cursor", "Claude Code"],
  frontend: ["React", "Next.js", "Vite", "TypeScript", "Tailwind"],
  backend: ["Convex", "Supabase", "Firebase"],
  database: ["Convex", "Supabase", "Firebase", "PostgreSQL", "MongoDB"],
  authentication: ["Supabase", "Auth0", "Clerk", "Better Auth", "WorkOS"],
  apis: ["OpenAI", "Claude", "Google Gemini", "Stripe", "Resend"],
};

const APP_TYPES: { value: AppType; label: string; icon: React.ReactNode; description: string }[] = [
  { value: "web", label: "Web", icon: <Globe className="w-6 h-6" />, description: "Browser-based web application" },
  { value: "mobile", label: "Mobile", icon: <Smartphone className="w-6 h-6" />, description: "iOS and/or Android app" },
  { value: "desktop", label: "Desktop", icon: <Monitor className="w-6 h-6" />, description: "macOS, Windows or Linux app" },
];

export default function NewAppPage() {
  const router = useRouter();
  const createApp = useMutation(api.apps.createApp);

  const [step, setStep] = React.useState(1);
  const [appName, setAppName] = React.useState("");
  const [appType, setAppType] = React.useState<AppType | null>(null);
  const [stack, setStack] = React.useState<StackState>({
    builder: [], frontend: [], backend: [], database: [], authentication: [], apis: [],
  });
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(skipStack = false) {
    if (!appName || !appType) return;
    setLoading(true);
    try {
      const appId = await createApp({
        name: appName,
        type: appType,
        stack: skipStack ? { builder: [], frontend: [], backend: [], database: [], authentication: [], apis: [] } : stack,
      });
      router.push(`/app/${appId}/prd`);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface-subtle flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xl">
        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-body font-medium transition-all",
                  step === s
                    ? "bg-gray-900 text-white"
                    : step > s
                    ? "bg-gray-900 text-white opacity-40"
                    : "bg-gray-100 text-gray-400"
                )}
              >
                {s}
              </div>
              {s < 3 && (
                <div className={cn("w-8 h-px", step > s ? "bg-gray-900 opacity-40" : "bg-gray-200")} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: App Name */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-8">
            <h1 className="text-2xl font-heading font-medium text-gray-900 mb-2">
              What's your app called?
            </h1>
            <p className="text-gray-500 font-body text-sm mb-6">
              Give your project a name to get started
            </p>
            <Input
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="e.g. MyAwesomeApp"
              className="text-base mb-6"
              onKeyDown={(e) => {
                if (e.key === "Enter" && appName.trim().length >= 2) setStep(2);
              }}
              autoFocus
            />
            <Button
              onClick={() => setStep(2)}
              disabled={appName.trim().length < 2}
              className="w-full"
              size="lg"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Step 2: App Type */}
        {step === 2 && (
          <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-8">
            <h1 className="text-2xl font-heading font-medium text-gray-900 mb-2">
              What type of app?
            </h1>
            <p className="text-gray-500 font-body text-sm mb-6">
              Choose the platform you're building for
            </p>
            <div className="grid grid-cols-3 gap-3 mb-6">
              {APP_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => {
                    setAppType(type.value);
                    setStep(3);
                  }}
                  className={cn(
                    "flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all",
                    appType === type.value
                      ? "border-gray-900 bg-gray-50"
                      : "border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center",
                    appType === type.value ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-500"
                  )}>
                    {type.icon}
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-heading font-medium text-gray-900">{type.label}</div>
                    <div className="text-xs text-gray-500 font-body mt-0.5">{type.description}</div>
                  </div>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 font-body transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          </div>
        )}

        {/* Step 3: Tech Stack */}
        {step === 3 && (
          <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-8">
            <h1 className="text-2xl font-heading font-medium text-gray-900 mb-2">
              What's your tech stack?
            </h1>
            <p className="text-gray-500 font-body text-sm mb-6">
              Add the tools and frameworks you're using — or skip to do this later
            </p>
            <div className="space-y-4 mb-6">
              {(Object.keys(STACK_OPTIONS) as (keyof typeof STACK_OPTIONS)[]).map((key) => (
                <StackFieldInput
                  key={key}
                  label={key.charAt(0).toUpperCase() + key.slice(1)}
                  options={STACK_OPTIONS[key]}
                  value={stack[key]}
                  onChange={(tags) => setStack((prev) => ({ ...prev, [key]: tags }))}
                />
              ))}
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => handleSubmit(true)}
                disabled={loading}
                className="flex-1"
              >
                Skip for now
              </Button>
              <Button
                onClick={() => handleSubmit(false)}
                disabled={loading}
                className="flex-1"
              >
                {loading ? "Creating..." : "Create app"} {!loading && <ArrowRight className="w-4 h-4" />}
              </Button>
            </div>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 font-body transition-colors mt-4"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
