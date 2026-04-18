"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useApp } from "@/components/shell/AppContext";
import { Id } from "@/convex/_generated/dataModel";
import { MarkdownEditor } from "@/components/ui/MarkdownEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Download, CheckCircle, Loader2 } from "lucide-react";

type SaveState = "idle" | "saving" | "saved";

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export default function DocEditorPage({
  params,
}: {
  params: Promise<{ appId: string; docId: string }>;
}) {
  const { appId } = useApp();
  const { docId: rawDocId } = React.use(params);
  const docId = rawDocId as Id<"knowledge">;
  const doc = useQuery(api.knowledge.getDoc, { docId });
  const updateDoc = useMutation(api.knowledge.updateDoc);

  const [title, setTitle] = React.useState("");
  const [content, setContent] = React.useState("");
  const [saveState, setSaveState] = React.useState<SaveState>("idle");
  const [lastSaved, setLastSaved] = React.useState<Date | null>(null);
  const initialized = React.useRef(false);

  React.useEffect(() => {
    if (doc && !initialized.current) {
      initialized.current = true;
      setTitle(doc.title);
      setContent(doc.content);
    }
  }, [doc]);

  const debouncedContent = useDebounce(content, 1500);
  const debouncedTitle = useDebounce(title, 1500);

  React.useEffect(() => {
    if (!initialized.current) return;
    if (
      debouncedContent === doc?.content &&
      debouncedTitle === doc?.title
    )
      return;
    setSaveState("saving");
    updateDoc({ docId, title: debouncedTitle, content: debouncedContent })
      .then(() => {
        setSaveState("saved");
        setLastSaved(new Date());
        setTimeout(() => setSaveState("idle"), 3000);
      })
      .catch(() => setSaveState("idle"));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedContent, debouncedTitle]);

  function handleDownload() {
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title || "document"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!doc) {
    return (
      <div className="p-6">
        <div className="h-6 w-32 bg-gray-100 rounded-xl animate-pulse mb-4" />
        <div className="h-10 w-full bg-gray-100 rounded-xl animate-pulse mb-4" />
        <div className="h-[500px] bg-gray-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-6 gap-4">
      <div className="flex items-center justify-between">
        <Link
          href={`/app/${appId}/knowledge`}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 font-body transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Knowledge
        </Link>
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
              Last saved{" "}
              {lastSaved.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="w-3.5 h-3.5" />
            Download
          </Button>
        </div>
      </div>

      <Input
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          setSaveState("idle");
        }}
        className="text-xl font-heading font-medium border-0 border-b border-gray-100 rounded-none px-0 focus:ring-0 shadow-none bg-transparent"
        placeholder="Document title"
      />

      <div className="flex-1 min-h-0">
        <MarkdownEditor
          value={content}
          onChange={(v) => {
            setContent(v);
            setSaveState("idle");
          }}
          height={Math.max(400, typeof window !== "undefined" ? window.innerHeight - 240 : 600)}
          preview="live"
        />
      </div>
    </div>
  );
}
