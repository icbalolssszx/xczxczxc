import { useState } from "react";
import { useRealtimeTable } from "@/hooks/use-realtime";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, Edit3, Save, X, Copy } from "lucide-react";

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function AdminProducts() {
  const { data: products } = useRealtimeTable<any>("products", { order: "sort_order" });
  const { data: categories } = useRealtimeTable<any>("categories", { order: "sort_order" });
  const { data: durations } = useRealtimeTable<any>("product_durations", { order: "sort_order" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<any>(null);

  const startEdit = (p: any) => {
    setEditingId(p.id);
    setDraft({
      ...p,
      gallery: Array.isArray(p.gallery) ? p.gallery.join("\n") : "",
      features: Array.isArray(p.features) ? p.features.join("\n") : "",
    });
  };

  const cancel = () => { setEditingId(null); setDraft(null); };

  const save = async () => {
    if (!draft) return;
    const payload = {
      name: draft.name,
      slug: draft.slug || slugify(draft.name),
      description: draft.description,
      image_url: draft.image_url,
      gallery: (draft.gallery || "").split("\n").map((x: string) => x.trim()).filter(Boolean),
      features: (draft.features || "").split("\n").map((x: string) => x.trim()).filter(Boolean),
      category_id: draft.category_id || null,
      status: draft.status,
      featured: !!draft.featured,
      sort_order: Number(draft.sort_order || 0),
    };
    const { error } = await supabase.from("products").update(payload).eq("id", editingId!);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    cancel();
  };

  const create = async () => {
    const name = "New Product";
    const { error } = await supabase.from("products").insert({ name, slug: slugify(name) + "-" + Date.now(), status: "active" });
    if (error) return toast.error(error.message);
    toast.success("Product created");
  };

  const duplicate = async (p: any) => {
    const { error } = await supabase.from("products").insert({
      name: p.name + " (Copy)",
      slug: p.slug + "-copy-" + Date.now(),
      description: p.description,
      image_url: p.image_url,
      gallery: p.gallery,
      features: p.features,
      category_id: p.category_id,
      status: "active",
    });
    if (error) return toast.error(error.message);
    toast.success("Duplicated");
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
  };

  return (
    <div className="pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">All product changes propagate live to the storefront.</p>
        </div>
        <button onClick={create} className="btn-hero inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm">
          <Plus className="h-4 w-4" /> New Product
        </button>
      </div>

      <div className="mt-6 space-y-3">
        {products.map((p) => {
          const isEditing = editingId === p.id;
          const ds = durations.filter((d) => d.product_id === p.id);
          return (
            <div key={p.id} className="rounded-2xl glass p-5">
              {!isEditing ? (
                <div className="flex flex-wrap items-start gap-4">
                  {p.image_url ? <img src={p.image_url} alt="" className="h-16 w-16 rounded-lg object-cover" /> : <div className="h-16 w-16 rounded-lg bg-secondary" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><span className="font-heading text-lg font-bold">{p.name}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${p.status === "active" ? "bg-success/20 text-success" : "bg-muted text-muted-foreground"}`}>{p.status}</span>
                      {p.featured && <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary-glow">Featured</span>}
                    </div>
                    <div className="text-xs text-muted-foreground">/{p.slug} · {ds.length} duration{ds.length !== 1 ? "s" : ""}</div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => duplicate(p)} className="rounded-md glass p-2 text-muted-foreground hover:text-foreground"><Copy className="h-4 w-4" /></button>
                    <button onClick={() => startEdit(p)} className="rounded-md glass p-2 text-muted-foreground hover:text-foreground"><Edit3 className="h-4 w-4" /></button>
                    <button onClick={() => remove(p.id)} className="rounded-md glass p-2 text-destructive-foreground hover:bg-destructive/20"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  <Field label="Name"><input value={draft.name || ""} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="input" /></Field>
                  <Field label="Slug (URL)"><input value={draft.slug || ""} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} className="input" /></Field>
                  <Field label="Image URL" full><input value={draft.image_url || ""} onChange={(e) => setDraft({ ...draft, image_url: e.target.value })} className="input" /></Field>
                  <Field label="Description" full><textarea value={draft.description || ""} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={3} className="input" /></Field>
                  <Field label="Gallery URLs (one per line)" full><textarea value={draft.gallery || ""} onChange={(e) => setDraft({ ...draft, gallery: e.target.value })} rows={3} className="input" /></Field>
                  <Field label="Features (one per line)" full><textarea value={draft.features || ""} onChange={(e) => setDraft({ ...draft, features: e.target.value })} rows={4} className="input" /></Field>
                  <Field label="Category">
                    <select value={draft.category_id || ""} onChange={(e) => setDraft({ ...draft, category_id: e.target.value || null })} className="input">
                      <option value="">— None —</option>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </Field>
                  <Field label="Status">
                    <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })} className="input">
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </Field>
                  <Field label="Sort order"><input type="number" value={draft.sort_order || 0} onChange={(e) => setDraft({ ...draft, sort_order: e.target.value })} className="input" /></Field>
                  <Field label="Featured">
                    <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={!!draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} /> Show in featured section</label>
                  </Field>
                  <div className="md:col-span-2 flex gap-2">
                    <button onClick={save} className="btn-hero inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm"><Save className="h-4 w-4" /> Save</button>
                    <button onClick={cancel} className="inline-flex items-center gap-2 rounded-lg glass px-4 py-2 text-sm"><X className="h-4 w-4" /> Cancel</button>
                  </div>
                </div>
              )}

              <DurationsManager productId={p.id} durations={ds} />
            </div>
          );
        })}
      </div>
      <style>{`.input{width:100%;border-radius:0.75rem;background:color-mix(in oklab,var(--color-card) 70%, transparent);padding:0.625rem 0.875rem;font-size:0.875rem;outline:none;border:1px solid var(--color-border);} .input:focus{border-color:var(--color-primary)}`}</style>
    </div>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <label className="mb-1 block text-[11px] uppercase tracking-widest text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}

function DurationsManager({ productId, durations }: { productId: string; durations: any[] }) {
  const [newLabel, setNewLabel] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const add = async () => {
    if (!newLabel || !newPrice) return;
    const { error } = await supabase.from("product_durations").insert({ product_id: productId, label: newLabel, price: Number(newPrice), sort_order: durations.length + 1 });
    if (error) return toast.error(error.message);
    setNewLabel(""); setNewPrice("");
  };
  const update = async (id: string, patch: any) => {
    const { error } = await supabase.from("product_durations").update(patch).eq("id", id);
    if (error) toast.error(error.message);
  };
  const remove = async (id: string) => {
    const { error } = await supabase.from("product_durations").delete().eq("id", id);
    if (error) toast.error(error.message);
  };

  return (
    <div className="mt-4 border-t border-border pt-4">
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Durations</div>
      <div className="space-y-2">
        {durations.map((d) => (
          <div key={d.id} className="grid grid-cols-12 items-center gap-2">
            <input defaultValue={d.label} onBlur={(e) => update(d.id, { label: e.target.value })} className="input col-span-3" />
            <input type="number" step="0.01" defaultValue={d.price} onBlur={(e) => update(d.id, { price: Number(e.target.value) })} className="input col-span-2" placeholder="Price" />
            <input type="number" step="0.01" defaultValue={d.sale_price ?? ""} onBlur={(e) => update(d.id, { sale_price: e.target.value === "" ? null : Number(e.target.value) })} className="input col-span-2" placeholder="Sale" />
            <input type="number" defaultValue={d.sort_order} onBlur={(e) => update(d.id, { sort_order: Number(e.target.value) })} className="input col-span-2" placeholder="Sort" />
            <label className="col-span-2 inline-flex items-center gap-1 text-xs"><input type="checkbox" defaultChecked={d.enabled} onChange={(e) => update(d.id, { enabled: e.target.checked })} /> enabled</label>
            <button onClick={() => remove(d.id)} className="col-span-1 rounded-md glass p-2 text-destructive-foreground hover:bg-destructive/20"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <div className="grid grid-cols-12 items-center gap-2 pt-2">
          <input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="e.g. 1 Week" className="input col-span-5" />
          <input value={newPrice} onChange={(e) => setNewPrice(e.target.value)} type="number" step="0.01" placeholder="Price USD" className="input col-span-4" />
          <button onClick={add} className="btn-hero col-span-3 inline-flex items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs"><Plus className="h-3 w-3" /> Add Duration</button>
        </div>
      </div>
    </div>
  );
}
