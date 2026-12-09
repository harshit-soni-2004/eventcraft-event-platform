import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Maximize2,
  Plus,
  Save,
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

export function LandingPageBuilderTab({ event }: { event: EventItem }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<LandingPageConfig | null>(null);
  const [dirty, setDirty] = useState(false);
  const [newSectionType, setNewSectionType] = useState<SectionType>("schedule");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [fullScreen, setFullScreen] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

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
      setSaveError(null);
      setSaveMessage("Landing page saved.");
      queryClient.setQueryData(["landing-page", event.id], updated);
      setTimeout(() => setSaveMessage(null), 2500);
    },
    onError: (err) => {
      setSaveError(err instanceof ApiClientError ? err.message : "Failed to save landing page");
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
    return <div className="h-96 rounded-lg bg-slate-200 animate-pulse" />;
  }

  if (isError) {
    return (
      <Card className="border-destructive/40">
        <CardContent className="pt-6 text-sm text-destructive">{error.message}</CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          {dirty && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
              Unsaved changes
            </span>
          )}
          {saveMessage && (
            <span className="text-xs font-medium text-emerald-700">{saveMessage}</span>
          )}
          {saveError && (
            <span className="text-xs font-medium text-destructive">{saveError}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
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
        <div className="lg:col-span-5 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Theme &amp; Template</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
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
              <CardTitle className="text-base">Sections</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <select
                  className="flex h-9 flex-1 rounded-md border border-input bg-background px-2 text-sm"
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

              <div className="space-y-2">
                {draft.sections.map((sec, idx) => {
                  const isOpen = expandedId === sec.id;
                  return (
                    <div key={sec.id} className="rounded-md border border-border bg-card">
                      <div className="flex items-center justify-between px-3 py-2">
                        <button
                          type="button"
                          className="text-left text-sm font-medium flex-1"
                          onClick={() => setExpandedId(isOpen ? null : sec.id)}
                        >
                          {SECTION_LABELS[sec.type]} —{" "}
                          <span className="text-muted-foreground font-normal">
                            {String(sec.content.heading || "Untitled")}
                          </span>
                        </button>
                        <div className="flex items-center gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            onClick={() => moveSection(idx, -1)}
                            disabled={idx === 0}
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            onClick={() => moveSection(idx, 1)}
                            disabled={idx === draft.sections.length - 1}
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            onClick={() =>
                              updateDraft((p) => ({
                                ...p,
                                sections: p.sections.map((s) =>
                                  s.id === sec.id ? { ...s, visible: !s.visible } : s
                                ),
                              }))
                            }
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
                            onClick={() => removeSection(sec.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        </div>
                      </div>

                      {isOpen && (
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
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-lg border border-border overflow-hidden shadow-sm bg-white text-slate-900">
            <div className="border-b border-border bg-surface-raised px-3 py-1.5 text-xs text-muted-foreground flex items-center justify-between">
              <span>Live Draft Preview</span>
              <span>/event/{event.slug}</span>
            </div>
            <div className="max-h-[75vh] overflow-y-auto">
              <LandingRenderer event={event} config={draft} mode="preview" />
            </div>
          </div>
        </div>
      </div>

      {fullScreen && (
        <div className="fixed inset-0 z-50 bg-white overflow-y-auto">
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
