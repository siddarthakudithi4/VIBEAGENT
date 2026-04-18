"use client";

import * as React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useApp } from "@/components/shell/AppContext";
import { MarkdownEditor } from "@/components/ui/MarkdownEditor";
import { Button } from "@/components/ui/button";
import { Download, CheckCircle, Loader2 } from "lucide-react";

type SaveState = "idle" | "saving" | "saved";

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export default function PRDPage() {
  const { appId, app } = useApp();
  const prdData = useQuery(api.prd.getPrd, { appId });
  const upsertPrd = useMutation(api.prd.upsertPrd);

  const [content, setContent] = React.useState("");
  const [saveState, setSaveState] = React.useState<SaveState>("idle");
  const [lastSaved, setLastSaved] = React.useState<Date | null>(null);
  const isInitialized = React.useRef(false);

  // Initialise content from DB once
  React.useEffect(() => {
    if (prdData !== undefined && !isInitialized.current) {
      isInitialized.current = true;
      setContent(prdData?.content ?? "");
    }
  }, [prdData]);

  const debouncedContent = useDebounce(content, 1500);

  // Auto-save on debounced content change
  React.useEffect(() => {
    if (!isInitialized.current) return;
    if (debouncedContent === (prdData?.content ?? "")) return;
    setSaveState("saving");
    upsertPrd({ appId, content: debouncedContent })
      .then(() => {
        setSaveState("saved");
        setLastSaved(new Date());
        setTimeout(() => setSaveState("idle"), 3000);
      })
      .catch(() => setSaveState("idle"));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedContent]);

  function handleChange(val: string) {
    setContent(val);
    setSaveState("idle");
  }

  function handleDownload() {
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${app?.name ?? "prd"}-prd.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="h-full flex flex-col p-6 gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-heading font-medium text-gray-900">
            Product Requirements Document
          </h1>
          <p className="text-sm text-gray-500 font-body mt-0.5">
            Document your product vision, goals and requirements
          </p>
        </div>
        <div className="flex items-center gap-3">
          {saveState === "saving" && (
            <span className="flex items-center gap-1.5 text-xs text-gray-400 font-body">
              <Loader2 className="w-3 h-3 animate-spin" /> Saving...
            </span>
          )}
          {saveState === "saved" && (
            <span className="flex items-center gap-1.5 text-xs text-green-600 font-body">
              <CheckCircle className="w-3 h-3" /> Saved
            </span>
          )}
          {saveState === "idle" && lastSaved && (
            <span className="text-xs text-gray-400 font-body">
              Last saved {lastSaved.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="w-3.5 h-3.5" />
            Download
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <MarkdownEditor
          value={content}
          onChange={handleChange}
          height={Math.max(400, typeof window !== "undefined" ? window.innerHeight - 220 : 600)}
          preview="live"
        />
      </div>
    </div>
  );
}
