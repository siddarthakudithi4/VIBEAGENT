"use client";

import * as React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useApp } from "@/components/shell/AppContext";
import { Id, Doc } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Plus,
  Sparkles,
  Loader2,
  GripVertical,
  CheckCircle2,
  Circle,
  ArrowRight,
  Lightbulb,
  PenLine,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Status = "planned" | "in_progress" | "done";
type View = "release" | "progress";

const STATUS_LABELS: Record<Status, string> = {
  planned: "Planned",
  in_progress: "In Progress",
  done: "Done",
};

const STATUS_OPTIONS: Status[] = ["planned", "in_progress", "done"];

// ─── Feature Card ────────────────────────────────────────────────────────────

function FeatureCard({
  feature,
  onDelete,
}: {
  feature: Doc<"features">;
  onDelete: (id: Id<"features">) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: feature._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-xl border border-gray-100 shadow-soft p-3.5 group"
    >
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-0.5 p-0.5 text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing flex-shrink-0"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-heading font-medium text-gray-900 leading-tight">
              {feature.name}
            </h4>
            <button
              onClick={() => onDelete(feature._id)}
              className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-gray-300 hover:text-red-400 transition-all flex-shrink-0"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
          {feature.description && (
            <p className="text-xs text-gray-500 font-body mt-1 line-clamp-2">
              {feature.description}
            </p>
          )}
          <div className="mt-2">
            <Badge variant={feature.status}>{STATUS_LABELS[feature.status]}</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Droppable Release Column ────────────────────────────────────────────────

function ReleaseColumn({
  release,
  features,
  onAddFeature,
  onDeleteFeature,
}: {
  release: Doc<"releases">;
  features: Doc<"features">[];
  onAddFeature: (releaseId: Id<"releases">) => void;
  onDeleteFeature: (id: Id<"features">) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: release._id });
  const featureIds = features.map((f) => f._id);

  return (
    <div className="flex-shrink-0 w-72">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-heading font-medium text-gray-900">
          {release.name}
        </h3>
        <span className="text-xs text-gray-400 font-body">
          {features.length} feature{features.length !== 1 ? "s" : ""}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "min-h-32 rounded-2xl border-2 border-dashed p-2 space-y-2 transition-colors",
          isOver ? "border-gray-400 bg-gray-50" : "border-gray-100 bg-white"
        )}
      >
        <SortableContext
          items={featureIds}
          strategy={verticalListSortingStrategy}
        >
          {features.map((f) => (
            <FeatureCard key={f._id} feature={f} onDelete={onDeleteFeature} />
          ))}
        </SortableContext>
        <button
          onClick={() => onAddFeature(release._id)}
          className="w-full flex items-center gap-1.5 justify-center py-2.5 rounded-xl text-xs text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors font-body"
        >
          <Plus className="w-3.5 h-3.5" /> Add feature
        </button>
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function FeaturesPage() {
  const { appId, app } = useApp();
  const prd = useQuery(api.prd.getPrd, { appId });
  const releases = useQuery(api.releases.getReleases, { appId });
  const allFeatures = useQuery(api.features.getFeaturesByApp, { appId });
  const createRelease = useMutation(api.releases.createRelease);
  const createFeature = useMutation(api.features.createFeature);
  const moveFeature = useMutation(api.features.moveFeature);
  const deleteFeature = useMutation(api.features.deleteFeature);

  const [view, setView] = React.useState<View>("release");
  const [activeId, setActiveId] = React.useState<Id<"features"> | null>(null);

  // New release dialog
  const [newReleaseOpen, setNewReleaseOpen] = React.useState(false);
  const [newReleaseName, setNewReleaseName] = React.useState("");

  // Add feature dialog
  const [addFeatureOpen, setAddFeatureOpen] = React.useState(false);
  const [targetReleaseId, setTargetReleaseId] = React.useState<Id<"releases"> | null>(null);
  const [addMode, setAddMode] = React.useState<"choose" | "scratch" | "ideas">("choose");

  // Create from scratch form
  const [newFeatureName, setNewFeatureName] = React.useState("");
  const [newFeatureDesc, setNewFeatureDesc] = React.useState("");
  const [newFeatureStatus, setNewFeatureStatus] = React.useState<Status>("planned");

  // Feature ideas
  const [ideas, setIdeas] = React.useState<Array<{ name: string; description: string }>>([]);
  const [selectedIdeas, setSelectedIdeas] = React.useState<Set<number>>(new Set());
  const [generatingIdeas, setGeneratingIdeas] = React.useState(false);

  // Extracting from PRD
  const [extractingFeatures, setExtractingFeatures] = React.useState(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const sortedReleases = releases ? [...releases].sort((a, b) => a.order - b.order) : [];
  const featuresByRelease = React.useMemo(() => {
    if (!allFeatures || !releases) return {};
    const map: Record<string, Doc<"features">[]> = {};
    releases.forEach((r) => { map[r._id] = []; });
    allFeatures.forEach((f) => {
      if (map[f.releaseId]) map[f.releaseId].push(f);
    });
    Object.values(map).forEach((arr) => arr.sort((a, b) => a.order - b.order));
    return map;
  }, [allFeatures, releases]);

  async function handleCreateRelease() {
    if (!newReleaseName.trim()) return;
    await createRelease({ appId, name: newReleaseName });
    setNewReleaseName("");
    setNewReleaseOpen(false);
  }

  function openAddFeature(releaseId: Id<"releases">) {
    setTargetReleaseId(releaseId);
    setAddMode("choose");
    setNewFeatureName("");
    setNewFeatureDesc("");
    setNewFeatureStatus("planned");
    setIdeas([]);
    setSelectedIdeas(new Set());
    setAddFeatureOpen(true);
  }

  async function handleCreateFromScratch() {
    if (!newFeatureName.trim() || !targetReleaseId) return;
    await createFeature({
      appId,
      releaseId: targetReleaseId,
      name: newFeatureName,
      description: newFeatureDesc,
      status: newFeatureStatus,
    });
    setAddFeatureOpen(false);
  }

  async function handleGenerateIdeas() {
    setGeneratingIdeas(true);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "feature_ideas",
          prdContent: prd?.content ?? "",
          appName: app?.name ?? "My App",
        }),
      });
      const { ideas: generated, error } = await res.json();
      if (error) throw new Error(error);
      setIdeas(generated);
    } catch (err) {
      console.error(err);
      alert("Failed to generate ideas. Please try again.");
    } finally {
      setGeneratingIdeas(false);
    }
  }

  async function handleAddIdeas() {
    if (!targetReleaseId) return;
    const selectedList = ideas.filter((_, i) => selectedIdeas.has(i));
    await Promise.all(
      selectedList.map((idea) =>
        createFeature({
          appId,
          releaseId: targetReleaseId,
          name: idea.name,
          description: idea.description,
          status: "planned",
        })
      )
    );
    setAddFeatureOpen(false);
  }

  async function handleExtractFromPRD() {
    if (!releases || releases.length === 0) {
      alert("Create at least one release first.");
      return;
    }
    setExtractingFeatures(true);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "features", prdContent: prd?.content ?? "" }),
      });
      const { features: extracted, error } = await res.json();
      if (error) throw new Error(error);
      const firstRelease = sortedReleases[0];
      await Promise.all(
        (extracted as Array<{ name: string; description: string; status: Status }>).map((f) =>
          createFeature({
            appId,
            releaseId: firstRelease._id,
            name: f.name,
            description: f.description,
            status: "planned",
          })
        )
      );
    } catch (err) {
      console.error(err);
      alert("Failed to extract features. Please try again.");
    } finally {
      setExtractingFeatures(false);
    }
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as Id<"features">);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    if (!over || !allFeatures) return;

    const activeFeature = allFeatures.find((f) => f._id === active.id);
    if (!activeFeature) return;

    // Determine if dropped on a release (droppable) or another feature
    const overRelease = releases?.find((r) => r._id === over.id);
    if (overRelease) {
      if (activeFeature.releaseId !== overRelease._id) {
        const destFeatures = featuresByRelease[overRelease._id] ?? [];
        await moveFeature({
          featureId: activeFeature._id,
          newReleaseId: overRelease._id,
          newOrder: destFeatures.length,
        });
      }
      return;
    }

    // Dropped on another feature → find its release
    const overFeature = allFeatures.find((f) => f._id === over.id);
    if (overFeature && overFeature.releaseId !== activeFeature.releaseId) {
      await moveFeature({
        featureId: activeFeature._id,
        newReleaseId: overFeature.releaseId,
        newOrder: overFeature.order,
      });
    }
  }

  async function handleDeleteFeature(featureId: Id<"features">) {
    if (confirm("Delete this feature?")) {
      await deleteFeature({ featureId });
    }
  }

  const activeFeature = activeId ? allFeatures?.find((f) => f._id === activeId) : null;
  const hasNoFeatures = !allFeatures || allFeatures.length === 0;

  // Progress view grouped by status
  const featuresByStatus = React.useMemo(() => {
    if (!allFeatures) return {} as Record<Status, Doc<"features">[]>;
    return STATUS_OPTIONS.reduce(
      (acc, s) => ({ ...acc, [s]: allFeatures.filter((f) => f.status === s) }),
      {} as Record<Status, Doc<"features">[]>
    );
  }, [allFeatures]);

  return (
    <div className="h-full flex flex-col p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-heading font-medium text-gray-900">Features</h1>
          <p className="text-sm text-gray-500 font-body mt-0.5">
            Plan and track your {app?.name} features
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
            {(["release", "progress"] as View[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-body font-medium transition-all capitalize",
                  view === v ? "bg-white text-gray-900 shadow-soft" : "text-gray-500"
                )}
              >
                {v === "release" ? "Releases" : "Progress"}
              </button>
            ))}
          </div>
          {view === "release" && (
            <>
              {hasNoFeatures && releases && releases.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExtractFromPRD}
                  disabled={extractingFeatures}
                >
                  {extractingFeatures ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  Extract from PRD
                </Button>
              )}
              <Button size="sm" onClick={() => setNewReleaseOpen(true)}>
                <Plus className="w-3.5 h-3.5" /> New release
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Release View */}
      {view === "release" && (
        <>
          {sortedReleases.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <Plus className="w-6 h-6 text-gray-400" />
                </div>
                <h3 className="text-base font-heading font-medium text-gray-900 mb-1">
                  No releases yet
                </h3>
                <p className="text-sm text-gray-400 font-body mb-4">
                  Create your first release to start adding features
                </p>
                <Button size="sm" onClick={() => setNewReleaseOpen(true)}>
                  <Plus className="w-3.5 h-3.5" /> New release
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-x-auto">
              <DndContext
                sensors={sensors}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
              >
                <div className="flex gap-4 pb-4 min-w-max">
                  {sortedReleases.map((release) => (
                    <ReleaseColumn
                      key={release._id}
                      release={release}
                      features={featuresByRelease[release._id] ?? []}
                      onAddFeature={openAddFeature}
                      onDeleteFeature={handleDeleteFeature}
                    />
                  ))}
                </div>
                <DragOverlay>
                  {activeFeature && (
                    <FeatureCard
                      feature={activeFeature}
                      onDelete={() => {}}
                    />
                  )}
                </DragOverlay>
              </DndContext>
            </div>
          )}
        </>
      )}

      {/* Progress View */}
      {view === "progress" && (
        <div className="flex-1 overflow-auto">
          {allFeatures && allFeatures.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-400 font-body text-sm">
                No features yet. Switch to Releases view to add features.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {STATUS_OPTIONS.map((status) => {
                const statusFeatures = featuresByStatus[status] ?? [];
                return (
                  <div key={status}>
                    <div className="flex items-center gap-2 mb-3">
                      {status === "done" ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : status === "in_progress" ? (
                        <ArrowRight className="w-4 h-4 text-blue-500" />
                      ) : (
                        <Circle className="w-4 h-4 text-gray-400" />
                      )}
                      <h3 className="text-sm font-heading font-medium text-gray-900">
                        {STATUS_LABELS[status]}
                      </h3>
                      <span className="text-xs text-gray-400 font-body">
                        ({statusFeatures.length})
                      </span>
                    </div>
                    {statusFeatures.length === 0 ? (
                      <div className="text-xs text-gray-300 font-body py-2 pl-6">
                        None
                      </div>
                    ) : (
                      <div className="space-y-2 pl-6">
                        {statusFeatures.map((f) => (
                          <div
                            key={f._id}
                            className="bg-white rounded-xl border border-gray-100 shadow-soft p-3.5"
                          >
                            <div className="font-heading text-sm font-medium text-gray-900">
                              {f.name}
                            </div>
                            {f.description && (
                              <p className="text-xs text-gray-500 font-body mt-1">
                                {f.description}
                              </p>
                            )}
                            <div className="mt-2 flex items-center gap-2">
                              <Badge variant={f.status}>{STATUS_LABELS[f.status]}</Badge>
                              {releases && (
                                <span className="text-xs text-gray-300 font-body">
                                  {releases.find((r) => r._id === f.releaseId)?.name}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* New Release Dialog */}
      <Dialog open={newReleaseOpen} onOpenChange={setNewReleaseOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>New release</DialogTitle>
          </DialogHeader>
          <Input
            value={newReleaseName}
            onChange={(e) => setNewReleaseName(e.target.value)}
            placeholder="e.g. v1.0 – MVP"
            onKeyDown={(e) => e.key === "Enter" && handleCreateRelease()}
            autoFocus
          />
          <Button
            onClick={handleCreateRelease}
            disabled={!newReleaseName.trim()}
            className="w-full mt-2"
          >
            Create release
          </Button>
        </DialogContent>
      </Dialog>

      {/* Add Feature Dialog */}
      <Dialog open={addFeatureOpen} onOpenChange={setAddFeatureOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add feature</DialogTitle>
          </DialogHeader>

          {addMode === "choose" && (
            <div className="grid grid-cols-2 gap-3 mt-2">
              <button
                onClick={() => {
                  setAddMode("ideas");
                  handleGenerateIdeas();
                }}
                className="flex flex-col items-center gap-3 p-5 rounded-2xl border-2 border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                  <Lightbulb className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <div className="text-sm font-heading font-medium text-gray-900">
                    Feature ideas
                  </div>
                  <div className="text-xs text-gray-500 font-body mt-0.5">
                    Generate 5 ideas with AI
                  </div>
                </div>
              </button>
              <button
                onClick={() => setAddMode("scratch")}
                className="flex flex-col items-center gap-3 p-5 rounded-2xl border-2 border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                  <PenLine className="w-5 h-5 text-gray-500" />
                </div>
                <div>
                  <div className="text-sm font-heading font-medium text-gray-900">
                    Create from scratch
                  </div>
                  <div className="text-xs text-gray-500 font-body mt-0.5">
                    Define your own feature
                  </div>
                </div>
              </button>
            </div>
          )}

          {addMode === "scratch" && (
            <div className="space-y-3 mt-2">
              <Input
                value={newFeatureName}
                onChange={(e) => setNewFeatureName(e.target.value)}
                placeholder="Feature name"
                autoFocus
              />
              <Textarea
                value={newFeatureDesc}
                onChange={(e) => setNewFeatureDesc(e.target.value)}
                placeholder="Description (optional)"
                rows={3}
              />
              <div>
                <label className="text-sm font-body font-medium text-gray-700 mb-1.5 block">
                  Status
                </label>
                <div className="flex gap-2">
                  {STATUS_OPTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => setNewFeatureStatus(s)}
                      className={cn(
                        "flex-1 py-1.5 rounded-xl text-xs font-body font-medium transition-all",
                        newFeatureStatus === s
                          ? "bg-gray-900 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      )}
                    >
                      {STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>
              <Button
                onClick={handleCreateFromScratch}
                disabled={!newFeatureName.trim()}
                className="w-full"
              >
                Add feature
              </Button>
            </div>
          )}

          {addMode === "ideas" && (
            <div className="mt-2">
              {generatingIdeas ? (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-gray-400 font-body">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating feature ideas...
                </div>
              ) : (
                <>
                  <p className="text-xs text-gray-500 font-body mb-3">
                    Select the ideas you'd like to add as features:
                  </p>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {ideas.map((idea, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          const next = new Set(selectedIdeas);
                          if (next.has(i)) next.delete(i);
                          else next.add(i);
                          setSelectedIdeas(next);
                        }}
                        className={cn(
                          "w-full text-left p-3.5 rounded-xl border-2 transition-all",
                          selectedIdeas.has(i)
                            ? "border-gray-900 bg-gray-50"
                            : "border-gray-100 hover:border-gray-200"
                        )}
                      >
                        <div className="flex items-start gap-2">
                          <div
                            className={cn(
                              "w-4 h-4 rounded-md border-2 flex-shrink-0 mt-0.5 flex items-center justify-center",
                              selectedIdeas.has(i)
                                ? "border-gray-900 bg-gray-900"
                                : "border-gray-300"
                            )}
                          >
                            {selectedIdeas.has(i) && (
                              <CheckCircle2 className="w-3 h-3 text-white" />
                            )}
                          </div>
                          <div>
                            <div className="text-sm font-heading font-medium text-gray-900">
                              {idea.name}
                            </div>
                            <p className="text-xs text-gray-500 font-body mt-0.5">
                              {idea.description}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                  <Button
                    onClick={handleAddIdeas}
                    disabled={selectedIdeas.size === 0}
                    className="w-full mt-3"
                  >
                    Add {selectedIdeas.size > 0 ? selectedIdeas.size : ""} feature
                    {selectedIdeas.size !== 1 ? "s" : ""}
                  </Button>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
