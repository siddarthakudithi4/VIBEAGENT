"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useApp } from "@/components/shell/AppContext";
import { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Plus,
  Sparkles,
  ExternalLink,
  Trash2,
  FileText,
  Loader2,
  Link as LinkIcon,
  Edit3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

type Tab = "url" | "scratch";

export default function KnowledgePage() {
  const { appId, app } = useApp();
  const router = useRouter();
  const docs = useQuery(api.knowledge.getKnowledgeDocs, { appId });
  const prd = useQuery(api.prd.getPrd, { appId });
  const createDoc = useMutation(api.knowledge.createDoc);
  const deleteDoc = useMutation(api.knowledge.deleteDoc);

  const [addOpen, setAddOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<Tab>("url");
  const [urlValue, setUrlValue] = React.useState("");
  const [scraping, setScraping] = React.useState(false);
  const [scratchTitle, setScratchTitle] = React.useState("");
  const [generating, setGenerating] = React.useState<string | null>(null);

  async function handleScrape() {
    if (!urlValue.trim()) return;
    setScraping(true);
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlValue }),
      });
      const { content, title, error } = await res.json();
      if (error) throw new Error(error);
      const docId = await createDoc({
        appId,
        title: title || urlValue,
        content,
        sourceUrl: urlValue,
      });
      setAddOpen(false);
      setUrlValue("");
      router.push(`/app/${appId}/knowledge/${docId}`);
    } catch (err) {
      console.error(err);
      alert("Failed to scrape URL. Please check the URL and try again.");
    } finally {
      setScraping(false);
    }
  }

  async function handleCreateScratch() {
    if (!scratchTitle.trim()) return;
    const docId = await createDoc({
      appId,
      title: scratchTitle,
      content: `# ${scratchTitle}\n\n`,
    });
    setAddOpen(false);
    setScratchTitle("");
    router.push(`/app/${appId}/knowledge/${docId}`);
  }

  async function handleQuickCreate(type: "pricing" | "market" | "persona") {
    setGenerating(type);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          prdContent: prd?.content ?? "",
          appName: app?.name ?? "My App",
        }),
      });
      const { content, title, error } = await res.json();
      if (error) throw new Error(error);
      const docId = await createDoc({ appId, title, content });
      router.push(`/app/${appId}/knowledge/${docId}`);
    } catch (err) {
      console.error(err);
      alert("Failed to generate document. Please try again.");
    } finally {
      setGenerating(null);
    }
  }

  async function handleDelete(docId: Id<"knowledge">, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (confirm("Delete this knowledge document?")) {
      await deleteDoc({ docId });
    }
  }

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-heading font-medium text-gray-900">Knowledge</h1>
          <p className="text-sm text-gray-500 font-body mt-0.5">
            Research, references, and context for {app?.name}
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)} size="sm">
          <Plus className="w-3.5 h-3.5" /> Add knowledge
        </Button>
      </div>

      {/* Quick Create */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5 mb-6">
        <div className="text-xs font-body font-medium text-gray-400 uppercase tracking-wide mb-3">
          Quick create
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { type: "pricing" as const, label: "Pricing Strategy" },
            { type: "market" as const, label: "Market Validation" },
            { type: "persona" as const, label: "Customer Persona" },
          ].map(({ type, label }) => (
            <button
              key={type}
              onClick={() => handleQuickCreate(type)}
              disabled={generating !== null}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-sm font-body text-gray-700",
                "hover:bg-gray-50 hover:border-gray-300 transition-all",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              {generating === type ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-gray-400" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-gray-400" />
              )}
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Knowledge Grid */}
      {docs === undefined ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-36 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : docs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
          <FileText className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 font-body text-sm">
            No knowledge docs yet. Add from a URL or create from scratch.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {docs.map((doc) => (
            <Link
              key={doc._id}
              href={`/app/${appId}/knowledge/${doc._id}`}
              className="group bg-white rounded-2xl border border-gray-100 shadow-soft p-5 hover:shadow-card hover:border-gray-200 transition-all relative"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-sm font-heading font-medium text-gray-900 line-clamp-2 flex-1 pr-2">
                  {doc.title}
                </h3>
                <button
                  onClick={(e) => handleDelete(doc._id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all flex-shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-gray-400 font-body line-clamp-3 mb-3">
                {doc.content.replace(/#+\s/g, "").slice(0, 150)}
              </p>
              {doc.sourceUrl && (
                <div className="flex items-center gap-1 text-xs text-gray-400 font-body">
                  <LinkIcon className="w-3 h-3" />
                  <span className="truncate">{new URL(doc.sourceUrl).hostname}</span>
                </div>
              )}
              <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <Edit3 className="w-3.5 h-3.5 text-gray-400" />
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Add Knowledge Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add knowledge</DialogTitle>
          </DialogHeader>

          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-4">
            {(["url", "scratch"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={cn(
                  "flex-1 py-1.5 rounded-lg text-sm font-body font-medium transition-all",
                  activeTab === t
                    ? "bg-white text-gray-900 shadow-soft"
                    : "text-gray-500 hover:text-gray-700"
                )}
              >
                {t === "url" ? "From URL" : "From scratch"}
              </button>
            ))}
          </div>

          {activeTab === "url" ? (
            <div className="space-y-3">
              <Input
                value={urlValue}
                onChange={(e) => setUrlValue(e.target.value)}
                placeholder="https://example.com/docs"
                type="url"
                onKeyDown={(e) => e.key === "Enter" && handleScrape()}
              />
              <p className="text-xs text-gray-400 font-body">
                We'll scrape the page and create a markdown document from its content.
              </p>
              <Button
                onClick={handleScrape}
                disabled={!urlValue.trim() || scraping}
                className="w-full"
              >
                {scraping ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Scraping...
                  </>
                ) : (
                  <>
                    <ExternalLink className="w-3.5 h-3.5" />
                    Scrape & add
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <Input
                value={scratchTitle}
                onChange={(e) => setScratchTitle(e.target.value)}
                placeholder="Document title"
                onKeyDown={(e) => e.key === "Enter" && handleCreateScratch()}
                autoFocus
              />
              <Button
                onClick={handleCreateScratch}
                disabled={!scratchTitle.trim()}
                className="w-full"
              >
                Create document
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
