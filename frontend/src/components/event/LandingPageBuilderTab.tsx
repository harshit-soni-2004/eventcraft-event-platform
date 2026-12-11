import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Loader2,
  Maximize2,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch, ApiClientError } from "@/lib/api";
import type {
  EventItem,
  LandingPageConfig,
  LandingSection,
  SectionType,
} from "@/types/event";
import { LandingRenderer } from "@/components/landing/LandingRenderer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const SECTION_LABELS: Record<SectionType, string> = {
  about: "About",
  schedule: "Schedule",
  speakers: "Speakers",
  sponsors: "Sponsors",
  venue: "Venue",
  faqs: "FAQs",
  contact: "Contact",
};

const STARTER_LOOKS = [
  {
    name: "Classic",
    template: "modern",
    theme: { primaryColor: "#2563eb", backgroundColor: "#ffffff", fontFamily: "Inter, sans-serif" },
  },
  {
    name: "Bold Dark",
    template: "immersive",
    theme: { primaryColor: "#6366f1", backgroundColor: "#f8fafc", fontFamily: "Inter, sans-serif" },
  },
  {
    name: "Minimal",
    template: "modern",
    theme: { primaryColor: "#0f172a", backgroundColor: "#fafafa", fontFamily: "Georgia, serif" },
  },
] as const;

function defaultContentFor(type: SectionType): Record<string, unknown> {
  switch (type) {
    case "about":
      return { heading: "About This Event", body: "", highlights: [] };
    case "schedule":
      return { heading: "Schedule", items: [{ time: "10:00 AM", title: "Opening Keynote", speaker: "", description: "" }] };
    case "speakers":
      return { heading: "Speakers", items: [{ name: "Speaker Name", role: "Role / Company", bio: "", imageUrl: "" }] };
    case "sponsors":
      return { heading: "Sponsors", items: [{ name: "Sponsor Name", tier: "Gold", logoUrl: "" }] };
    case "venue":
      return { heading: "Venue", address: "", directions: "" };
    case "faqs":
      return { heading: "FAQs", items: [{ question: "Is this event free?", answer: "Yes, admission is free." }] };
    case "contact":
      return { heading: "Contact", email: "", phone: "", note: "" };
  }
}

function SortableSectionRow({
  sec,
  idx,
  total,
  isOpen,
  onToggleOpen,
  onMove,
  onToggleVisible,
  onRemove,
  children,
}: {
  sec: LandingSection;
  idx: number;
  total: number;
  isOpen: boolean;
  onToggleOpen: () => void;
  onMove: (dir: -1 | 1) => void;
  onToggleVisible: () => void;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: sec.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="rounded-md border border-border bg-card">
      <div className="flex items-center justify-between px-2 py-2 gap-1">
        <button
          type="button"
          className="cursor-grab p-1 text-muted-foreground hover:text-foreground"
          aria-label={`Drag ${SECTION_LABELS[sec.type]} section`}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <button
          type="button"
          className="text-left text-sm font-medium flex-1 truncate"
          onClick={onToggleOpen}
        >
          {SECTION_LABELS[sec.type]} —{" "}
          <span className="text-muted-foreground font-normal">
            {String(sec.content.heading || "Untitled")}
          </span>
        </button>

        <div className="flex items-center gap-0.5">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            aria-label="Move section up"
            onClick={() => onMove(-1)}
            disabled={idx === 0}
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            aria-label="Move section down"
            onClick={() => onMove(1)}
            disabled={idx === total - 1}
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            aria-label={sec.visible ? "Hide section" : "Show section"}
            onClick={onToggleVisible}
          >
            {sec.visible ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
            )}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            aria-label="Remove section"
            onClick={onRemove}
          >
            <Trash2 className="h-3.5 w-3.5 text-destructive" />
          </Button>
        </div>
      </div>

      {isOpen && children}
    </div>
  );
}

export function LandingPageBuilderTab({ event }: { event: EventItem }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<LandingPageConfig | null>(null);
  const [dirty, setDirty] = useState(false);
  const [newSectionType, setNewSectionType] = useState<SectionType>("schedule");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [fullScreen, setFullScreen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["landing-page", event.id],
    queryFn: () => apiFetch<LandingPageConfig>(`/api/events/${event.id}/landing-page`),
  });

  useEffect(() => {
    if (data && !draft) {
      setDraft(data);
    }
  }, [data, draft]);

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const saveMutation = useMutation({
    mutationFn: (payload: LandingPageConfig) =>
      apiFetch<LandingPageConfig>(`/api/events/${event.id}/landing-page`, {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    onSuccess: (updated) => {
      setDraft(updated);
      setDirty(false);
      toast.success("Landing page saved");
      queryClient.setQueryData(["landing-page", event.id], updated);
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Failed to save landing page");
    },
  });

  async function uploadImage(file: File): Promise<string | null> {
    const fd = new FormData();
    fd.append("file", file);
    const res = await apiFetch<{ url: string }>(
      `/api/events/${event.id}/landing-page/upload-image`,
      { method: "POST", body: fd }
    );
    return res.url || null;
  }

  function updateDraft(updater: (prev: LandingPageConfig) => LandingPageConfig) {
    setDraft((prev) => (prev ? updater(prev) : prev));
    setDirty(true);
  }

  function addSection() {
    const id = `sec-${Date.now()}`;
    const section: LandingSection = {
      id,
      type: newSectionType,
      visible: true,
      content: defaultContentFor(newSectionType),
    };
    updateDraft((prev) => ({
      ...prev,
      sections: [...prev.sections, section],
    }));
    setExpandedId(id);
  }

  function moveSection(index: number, dir: -1 | 1) {
    updateDraft((prev) => {
      const next = [...prev.sections];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, sections: next };
    });
  }

  function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id || !draft) return;
    const oldIdx = draft.sections.findIndex((s) => s.id === active.id);
    const newIdx = draft.sections.findIndex((s) => s.id === over.id);
    if (oldIdx !== -1 && newIdx !== -1) {
      updateDraft((prev) => ({
        ...prev,
        sections: arrayMove(prev.sections, oldIdx, newIdx),
      }));
    }
  }

  function removeSection(id: string) {
    updateDraft((prev) => ({
      ...prev,
      sections: prev.sections.filter((s) => s.id !== id),
    }));
  }

  function updateSectionContent(id: string, patch: Record<string, unknown>) {
    updateDraft((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === id ? { ...s, content: { ...s.content, ...patch } } : s
      ),
    }));
  }

  if (isLoading || !draft) {
    return <div className="h-96 rounded-xl bg-muted animate-pulse" />;
  }

  if (isError) {
    return (
      <Card className="border-destructive/40">
        <CardContent className="pt-6 text-sm text-destructive">{error.message}</CardContent>
      </Card>
    );
  }

  const previewWidthClass =
    previewDevice === "mobile"
      ? "max-w-[375px]"
      : previewDevice === "tablet"
        ? "max-w-[768px]"
        : "w-full";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          {dirty && (
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-300">
              Unsaved changes
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setFullScreen(true)}>
            <Maximize2 className="mr-1.5 h-4 w-4" />
            Full-Screen Preview
          </Button>
          <Button
            size="sm"
            onClick={() => saveMutation.mutate(draft)}
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-1.5 h-4 w-4" />
            )}
            Save Landing Page
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 min-w-0 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Starter Looks &amp; Theme</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {STARTER_LOOKS.map((look) => (
                  <button
                    key={look.name}
                    type="button"
                    onClick={() =>
                      updateDraft((p) => ({
                        ...p,
                        template: look.template,
                        theme: { ...look.theme },
                      }))
                    }
                    className="rounded-lg border border-border bg-surface-raised p-2 text-left text-xs hover:border-primary transition-colors"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span
                        className="h-3 w-3 rounded-full border border-border"
                        style={{ backgroundColor: look.theme.primaryColor }}
                      />
                      <span className="font-semibold text-foreground">{look.name}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground capitalize">
                      {look.template}
                    </span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Template</Label>
                  <select
                    className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                    value={draft.template}
                    onChange={(e) =>
                      updateDraft((p) => ({ ...p, template: e.target.value }))
                    }
                  >
                    <option value="modern">Modern Editorial</option>
                    <option value="immersive">Immersive 3D Hero</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Font</Label>
                  <select
                    className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                    value={draft.theme.fontFamily}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        theme: { ...p.theme, fontFamily: e.target.value },
                      }))
                    }
                  >
                    <option value="Inter, sans-serif">Inter (Sans)</option>
                    <option value="Georgia, serif">Georgia (Serif)</option>
                    <option value="ui-monospace, monospace">Monospace</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Primary Color</Label>
                  <Input
                    type="color"
                    className="h-9 p-1"
                    value={draft.theme.primaryColor}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        theme: { ...p.theme, primaryColor: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Background Color</Label>
                  <Input
                    type="color"
                    className="h-9 p-1"
                    value={draft.theme.backgroundColor}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        theme: { ...p.theme, backgroundColor: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Sections (drag or arrows to reorder)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2 min-w-0">
                <select
                  className="flex h-9 flex-1 min-w-0 rounded-md border border-input bg-background px-2 text-sm"
                  value={newSectionType}
                  onChange={(e) => setNewSectionType(e.target.value as SectionType)}
                >
                  {Object.entries(SECTION_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
                <Button size="sm" onClick={addSection}>
                  <Plus className="mr-1 h-4 w-4" />
                  Add
                </Button>
              </div>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={draft.sections.map((s) => s.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {draft.sections.map((sec, idx) => {
                      const isOpen = expandedId === sec.id;
                      return (
                        <SortableSectionRow
                          key={sec.id}
                          sec={sec}
                          idx={idx}
                          total={draft.sections.length}
                          isOpen={isOpen}
                          onToggleOpen={() => setExpandedId(isOpen ? null : sec.id)}
                          onMove={(dir) => moveSection(idx, dir)}
                          onToggleVisible={() =>
                            updateDraft((p) => ({
                              ...p,
                              sections: p.sections.map((s) =>
                                s.id === sec.id ? { ...s, visible: !s.visible } : s
                              ),
                            }))
                          }
                          onRemove={() => removeSection(sec.id)}
                        >
                          <div className="border-t border-border p-3 space-y-3 text-sm bg-surface-raised/50">
                            <div className="space-y-1">
                              <Label className="text-xs">Heading</Label>
                              <Input
                                value={String(sec.content.heading || "")}
                                onChange={(e) =>
                                  updateSectionContent(sec.id, { heading: e.target.value })
                                }
                              />
                            </div>

                            {sec.type === "about" && (
                              <>
                                <div className="space-y-1">
                                  <Label className="text-xs">Body</Label>
                                  <Textarea
                                    rows={3}
                                    value={String(sec.content.body || "")}
                                    onChange={(e) =>
                                      updateSectionContent(sec.id, { body: e.target.value })
                                    }
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs">
                                    Highlights (comma-separated)
                                  </Label>
                                  <Input
                                    value={
                                      Array.isArray(sec.content.highlights)
                                        ? sec.content.highlights.join(", ")
                                        : ""
                                    }
                                    onChange={(e) =>
                                      updateSectionContent(sec.id, {
                                        highlights: e.target.value
                                          .split(",")
                                          .map((x) => x.trim())
                                          .filter(Boolean),
                                      })
                                    }
                                  />
                                </div>
                              </>
                            )}

                            {sec.type === "venue" && (
                              <>
                                <div className="space-y-1">
                                  <Label className="text-xs">Address / Link</Label>
                                  <Input
                                    value={String(sec.content.address || "")}
                                    onChange={(e) =>
                                      updateSectionContent(sec.id, { address: e.target.value })
                                    }
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs">Directions</Label>
                                  <Textarea
                                    rows={2}
                                    value={String(sec.content.directions || "")}
                                    onChange={(e) =>
                                      updateSectionContent(sec.id, { directions: e.target.value })
                                    }
                                  />
                                </div>
                              </>
                            )}

                            {sec.type === "contact" && (
                              <div className="space-y-2">
                                <Input
                                  placeholder="Contact email"
                                  value={String(sec.content.email || "")}
                                  onChange={(e) =>
                                    updateSectionContent(sec.id, { email: e.target.value })
                                  }
                                />
                                <Input
                                  placeholder="Contact phone"
                                  value={String(sec.content.phone || "")}
                                  onChange={(e) =>
                                    updateSectionContent(sec.id, { phone: e.target.value })
                                  }
                                />
                                <Textarea
                                  rows={2}
                                  placeholder="Note"
                                  value={String(sec.content.note || "")}
                                  onChange={(e) =>
                                    updateSectionContent(sec.id, { note: e.target.value })
                                  }
                                />
                              </div>
                            )}

                            {(sec.type === "schedule" ||
                              sec.type === "speakers" ||
                              sec.type === "sponsors" ||
                              sec.type === "faqs") && (
                              <ItemsEditor
                                type={sec.type}
                                items={
                                  Array.isArray(sec.content.items)
                                    ? (sec.content.items as Record<string, string>[])
                                    : []
                                }
                                onChange={(items) => updateSectionContent(sec.id, { items })}
                                onUploadImage={uploadImage}
                              />
                            )}
                          </div>
                        </SortableSectionRow>
                      );
                    })}
                  </div>
                </SortableContext>
              </DndContext>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7 min-w-0 space-y-3">
          <div className="rounded-lg border border-border overflow-hidden shadow-sm bg-surface-raised">
            <div className="border-b border-border bg-card px-3 py-2 text-xs text-muted-foreground flex items-center justify-between">
              <span>Live Draft Preview</span>
              <div className="flex items-center gap-1">
                <Button
                  size="icon"
                  variant={previewDevice === "mobile" ? "default" : "ghost"}
                  className="h-7 w-7"
                  aria-label="Mobile preview"
                  onClick={() => setPreviewDevice("mobile")}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant={previewDevice === "tablet" ? "default" : "ghost"}
                  className="h-7 w-7"
                  aria-label="Tablet preview"
                  onClick={() => setPreviewDevice("tablet")}
                >
                  <Tablet className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant={previewDevice === "desktop" ? "default" : "ghost"}
                  className="h-7 w-7"
                  aria-label="Desktop preview"
                  onClick={() => setPreviewDevice("desktop")}
                >
                  <Monitor className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <div className="max-h-[75vh] overflow-y-auto p-2 flex justify-center">
              <div className={`${previewWidthClass} w-full rounded-md overflow-hidden shadow-sm bg-white text-slate-900 transition-all`}>
                <LandingRenderer event={event} config={draft} mode="preview" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {fullScreen && (
        <div className="fixed inset-0 z-50 bg-white text-slate-900 overflow-y-auto">
          <div className="sticky top-0 z-50 flex items-center justify-between border-b bg-slate-900 px-4 py-2 text-white">
            <span className="text-sm font-medium">
              Full-Screen Draft Preview — {event.name}
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setFullScreen(false)}
            >
              <X className="mr-1.5 h-4 w-4" />
              Close Preview
            </Button>
          </div>
          <LandingRenderer event={event} config={draft} mode="preview" />
        </div>
      )}
    </div>
  );
}

function ItemsEditor({
  type,
  items,
  onChange,
  onUploadImage,
}: {
  type: "schedule" | "speakers" | "sponsors" | "faqs";
  items: Record<string, string>[];
  onChange: (items: Record<string, string>[]) => void;
  onUploadImage: (file: File) => Promise<string | null>;
}) {
  function updateItem(idx: number, key: string, val: string) {
    onChange(items.map((item, i) => (i === idx ? { ...item, [key]: val } : item)));
  }

  function addItem() {
    const empty: Record<string, string> =
      type === "schedule"
        ? { time: "", title: "", speaker: "", description: "" }
        : type === "speakers"
          ? { name: "", role: "", bio: "", imageUrl: "" }
          : type === "sponsors"
            ? { name: "", tier: "", logoUrl: "" }
            : { question: "", answer: "" };
    onChange([...items, empty]);
  }

  return (
    <div className="space-y-2">
      {items.map((item, idx) => (
        <div key={idx} className="rounded border border-border bg-card p-2.5 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-medium text-muted-foreground">
              Item #{idx + 1}
            </span>
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6"
              aria-label="Delete item"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
            >
              <Trash2 className="h-3 w-3 text-destructive" />
            </Button>
          </div>

          {type === "schedule" && (
            <>
              <Input
                placeholder="Time (e.g. 10:00 AM)"
                value={item.time || ""}
                onChange={(e) => updateItem(idx, "time", e.target.value)}
              />
              <Input
                placeholder="Session title"
                value={item.title || ""}
                onChange={(e) => updateItem(idx, "title", e.target.value)}
              />
              <Input
                placeholder="Speaker"
                value={item.speaker || ""}
                onChange={(e) => updateItem(idx, "speaker", e.target.value)}
              />
            </>
          )}

          {type === "speakers" && (
            <>
              <Input
                placeholder="Speaker name"
                value={item.name || ""}
                onChange={(e) => updateItem(idx, "name", e.target.value)}
              />
              <Input
                placeholder="Role / Company"
                value={item.role || ""}
                onChange={(e) => updateItem(idx, "role", e.target.value)}
              />
              <Textarea
                rows={2}
                placeholder="Short bio"
                value={item.bio || ""}
                onChange={(e) => updateItem(idx, "bio", e.target.value)}
              />
              <Input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await onUploadImage(file);
                    if (url) updateItem(idx, "imageUrl", url);
                  }
                }}
              />
            </>
          )}

          {type === "sponsors" && (
            <>
              <Input
                placeholder="Sponsor name"
                value={item.name || ""}
                onChange={(e) => updateItem(idx, "name", e.target.value)}
              />
              <Input
                placeholder="Tier (e.g. Gold)"
                value={item.tier || ""}
                onChange={(e) => updateItem(idx, "tier", e.target.value)}
              />
              <Input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await onUploadImage(file);
                    if (url) updateItem(idx, "logoUrl", url);
                  }
                }}
              />
            </>
          )}

          {type === "faqs" && (
            <>
              <Input
                placeholder="Question"
                value={item.question || ""}
                onChange={(e) => updateItem(idx, "question", e.target.value)}
              />
              <Textarea
                rows={2}
                placeholder="Answer"
                value={item.answer || ""}
                onChange={(e) => updateItem(idx, "answer", e.target.value)}
              />
            </>
          )}
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" className="w-full" onClick={addItem}>
        <Plus className="mr-1 h-3.5 w-3.5" />
        Add Item
      </Button>
    </div>
  );
}
