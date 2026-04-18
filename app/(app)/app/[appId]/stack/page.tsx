"use client";

import * as React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useApp } from "@/components/shell/AppContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StackFieldInput } from "@/components/wizard/StackFieldInput";
import { Sparkles, Loader2, Edit2, Check, X } from "lucide-react";

const STACK_OPTIONS = {
  builder: ["Lovable", "Bolt", "Replit", "Cursor", "Claude Code"],
  frontend: ["React", "Next.js", "Vite", "TypeScript", "Tailwind"],
  backend: ["Convex", "Supabase", "Firebase"],
  database: ["Convex", "Supabase", "Firebase", "PostgreSQL", "MongoDB"],
  authentication: ["Supabase", "Auth0", "Clerk", "Better Auth", "WorkOS"],
  apis: ["OpenAI", "Claude", "Google Gemini", "Stripe", "Resend"],
};

type StackKey = keyof typeof STACK_OPTIONS;

const STACK_LABELS: Record<StackKey, string> = {
  builder: "Builder",
  frontend: "Frontend",
  backend: "Backend",
  database: "Database",
  authentication: "Authentication",
  apis: "APIs",
};

export default function StackPage() {
  const { appId } = useApp();
  const app = useQuery(api.apps.getApp, { appId });
  const prd = useQuery(api.prd.getPrd, { appId });
  const updateStack = useMutation(api.apps.updateStack);

  const [isEditing, setIsEditing] = React.useState(false);
  const [editStack, setEditStack] = React.useState<Record<StackKey, string[]>>();
  const [extracting, setExtracting] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const currentStack = app?.stack;

  function startEditing() {
    if (!currentStack) return;
    setEditStack({ ...currentStack });
    setIsEditing(true);
  }

  async function saveEdits() {
    if (!editStack) return;
    setSaving(true);
    await updateStack({ appId, stack: editStack });
    setSaving(false);
    setIsEditing(false);
  }

  function cancelEditing() {
    setIsEditing(false);
    setEditStack(undefined);
  }

  async function extractFromPRD() {
    if (!prd?.content) {
      alert("Add content to your PRD first, then extract the stack.");
      return;
    }
    setExtracting(true);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "stack", prdContent: prd.content }),
      });
      const { stack, error } = await res.json();
      if (error) throw new Error(error);
      await updateStack({ appId, stack });
    } catch (err) {
      console.error(err);
      alert("Failed to extract stack. Please try again.");
    } finally {
      setExtracting(false);
    }
  }

  if (!app || !currentStack) {
    return (
      <div className="p-6">
        <div className="h-8 w-48 bg-gray-100 rounded-xl animate-pulse mb-4" />
        <div className="grid grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const stack = isEditing ? editStack! : currentStack;
  const isEmpty = Object.values(currentStack).every((arr) => (arr as string[]).length === 0);

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-heading font-medium text-gray-900">Tech Stack</h1>
          <p className="text-sm text-gray-500 font-body mt-0.5">
            The tools and frameworks powering {app.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button variant="ghost" size="sm" onClick={cancelEditing}>
                <X className="w-3.5 h-3.5" /> Cancel
              </Button>
              <Button size="sm" onClick={saveEdits} disabled={saving}>
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                Save
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={extractFromPRD}
                disabled={extracting}
              >
                {extracting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                {extracting ? "Extracting..." : "Extract from PRD"}
              </Button>
              <Button variant="outline" size="sm" onClick={startEditing}>
                <Edit2 className="w-3.5 h-3.5" /> Edit
              </Button>
            </>
          )}
        </div>
      </div>

      {isEmpty && !isEditing && (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-8 text-center mb-6">
          <p className="text-gray-400 font-body text-sm mb-3">
            No tech stack defined yet
          </p>
          <div className="flex items-center justify-center gap-2">
            <Button variant="outline" size="sm" onClick={extractFromPRD} disabled={extracting}>
              <Sparkles className="w-3.5 h-3.5" />
              Extract from PRD
            </Button>
            <Button size="sm" onClick={startEditing}>
              <Edit2 className="w-3.5 h-3.5" /> Add manually
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {(Object.keys(STACK_LABELS) as StackKey[]).map((key) => (
          <div key={key} className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4">
            <div className="text-xs font-body font-medium text-gray-400 uppercase tracking-wide mb-3">
              {STACK_LABELS[key]}
            </div>
            {isEditing ? (
              <StackFieldInput
                label=""
                options={STACK_OPTIONS[key]}
                value={stack[key]}
                onChange={(tags) =>
                  setEditStack((prev) => ({ ...prev!, [key]: tags }))
                }
              />
            ) : (
              <div className="flex flex-wrap gap-1.5 min-h-6">
                {stack[key].length === 0 ? (
                  <span className="text-sm text-gray-300 font-body">—</span>
                ) : (
                  stack[key].map((tech) => (
                    <Badge key={tech} variant="outline" className="text-xs">
                      {tech}
                    </Badge>
                  ))
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
