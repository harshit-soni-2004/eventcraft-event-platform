import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { FieldType, FormFieldItem } from "@/types/event";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: "TEXT", label: "Short Text" },
  { value: "TEXTAREA", label: "Long Text" },
  { value: "EMAIL", label: "Email" },
  { value: "PHONE", label: "Phone" },
  { value: "NUMBER", label: "Number" },
  { value: "DROPDOWN", label: "Dropdown" },
  { value: "RADIO", label: "Radio Choice" },
  { value: "CHECKBOX", label: "Checkbox" },
  { value: "DATE", label: "Date" },
];

export function FormBuilderTab({ eventId }: { eventId: number }) {
  const queryClient = useQueryClient();
  const [fields, setFields] = useState<FormFieldItem[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [saveErr, setSaveErr] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["form-fields", eventId],
    queryFn: () => apiFetch<FormFieldItem[]>(`/api/events/${eventId}/form-fields`),
  });

  useEffect(() => {
    if (data && !initialized) {
      setFields(data);
      setInitialized(true);
    }
  }, [data, initialized]);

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
    mutationFn: (payload: FormFieldItem[]) =>
      apiFetch<FormFieldItem[]>(`/api/events/${eventId}/form-fields`, {
        method: "PUT",
        body: JSON.stringify(
          payload.map((f, i) => ({
            ...f,
            sortOrder: i,
          }))
        ),
      }),
    onSuccess: (updated) => {
      setFields(updated);
      setDirty(false);
      setSaveErr(null);
      setSaveMsg("Registration form saved.");
      toast.success("Registration form saved");
      queryClient.setQueryData(["form-fields", eventId], updated);
      setTimeout(() => setSaveMsg(null), 2500);
    },
    onError: (err) => {
      const msg = err instanceof ApiClientError ? err.message : "Failed to save form";
      setSaveErr(msg);
      toast.error(msg);
    },
  });

  function addField() {
    setDirty(true);
    setFields((prev) => [
      ...prev,
      {
        label: "New Question",
        type: "TEXT",
        required: false,
        options: [],
        sortOrder: prev.length,
        validation: {},
      },
    ]);
  }

  function moveField(idx: number, dir: -1 | 1) {
    setDirty(true);
    setFields((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  }

  function updateField(idx: number, patch: Partial<FormFieldItem>) {
    setDirty(true);
    setFields((prev) => prev.map((f, i) => (i === idx ? { ...f, ...patch } : f)));
  }

  if (isLoading) {
    return <div className="h-64 rounded-lg bg-muted animate-pulse" />;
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
        <div>
          <p className="text-sm text-muted-foreground">
            Attendees always provide their ticket tier and primary email. Add any extra
            registration fields below.
          </p>
          {saveMsg && <p className="text-xs font-medium text-emerald-700 mt-1">{saveMsg}</p>}
          {saveErr && <p className="text-xs font-medium text-destructive mt-1">{saveErr}</p>}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={addField}>
            <Plus className="mr-1.5 h-4 w-4" />
            Add Field
          </Button>
          <Button
            size="sm"
            onClick={() => saveMutation.mutate(fields)}
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-1.5 h-4 w-4" />
            )}
            Save Form
          </Button>
        </div>
      </div>

      {fields.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center space-y-3">
            <p className="text-sm text-muted-foreground">
              No custom fields yet. Add fields like Full Name, Organization, T-Shirt Size, etc.
            </p>
            <Button size="sm" onClick={addField}>
              <Plus className="mr-1.5 h-4 w-4" />
              Add First Field
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {fields.map((field, idx) => {
            const needsOptions =
              field.type === "DROPDOWN" ||
              field.type === "RADIO" ||
              field.type === "CHECKBOX";
            return (
              <Card key={field.id ?? `new-${idx}`}>
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-medium">
                    Field #{idx + 1}
                  </CardTitle>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      onClick={() => moveField(idx, -1)}
                      disabled={idx === 0}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      onClick={() => moveField(idx, 1)}
                      disabled={idx === fields.length - 1}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      onClick={() =>
                        setFields((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2 space-y-1">
                      <Label className="text-xs">Label</Label>
                      <Input
                        value={field.label}
                        onChange={(e) => updateField(idx, { label: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Type</Label>
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={field.type}
                        onChange={(e) =>
                          updateField(idx, { type: e.target.value as FieldType })
                        }
                      >
                        {FIELD_TYPES.map((ft) => (
                          <option key={ft.value} value={ft.value}>
                            {ft.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) =>
                          updateField(idx, { required: e.target.checked })
                        }
                      />
                      Required
                    </label>

                    {field.type === "NUMBER" && (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          placeholder="Min"
                          className="w-24 h-8 text-xs"
                          value={
                            field.validation?.min != null
                              ? String(field.validation.min)
                              : ""
                          }
                          onChange={(e) =>
                            updateField(idx, {
                              validation: {
                                ...field.validation,
                                min: e.target.value ? Number(e.target.value) : undefined,
                              },
                            })
                          }
                        />
                        <Input
                          type="number"
                          placeholder="Max"
                          className="w-24 h-8 text-xs"
                          value={
                            field.validation?.max != null
                              ? String(field.validation.max)
                              : ""
                          }
                          onChange={(e) =>
                            updateField(idx, {
                              validation: {
                                ...field.validation,
                                max: e.target.value ? Number(e.target.value) : undefined,
                              },
                            })
                          }
                        />
                      </div>
                    )}
                  </div>

                  {needsOptions && (
                    <div className="space-y-1">
                      <Label className="text-xs">
                        Options (comma-separated
                        {field.type === "CHECKBOX"
                          ? "; leave blank for a single consent checkbox"
                          : ""}
                        )
                      </Label>
                      <Input
                        placeholder="e.g. Small, Medium, Large"
                        value={field.options.join(", ")}
                        onChange={(e) =>
                          updateField(idx, {
                            options: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
