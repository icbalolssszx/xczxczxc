import { useState } from "react";
import { useRealtimeTable } from "@/hooks/use-realtime";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

function slugify(s: string) { return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

export default function AdminCategories() {
  const { data: categories } = useRealtimeTable<any>("categories", { order: "sort_order" });
  const [name, setName] = useState("");

  const add = async () => {
    if (!name) return;
    const { error } = await supabase.from("categories").insert({ name, slug: slugify(name) + "-" + Date.now().toString().slice(-4), sort_order: categories.length + 1 });
    if (error) return toast.error(error.message);
    setName("");
  };
  const update = async (id: string, patch: any) => {
    const { error } = await supabase.from("categories").update(patch).eq("id", id);
    if (error) toast.error(error.message);
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this category? Products inside will become uncategorized.")) return;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) toast.error(error.message);
  };

  return (
    <div className="pb-24">
      <h1 className="font-heading text-3xl font-bold">Categories</h1>

      <div className="mt-6 flex gap-2 max-w-md">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name" className="input flex-1" />
        <button onClick={add} className="btn-hero inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm"><Plus className="h-4 w-4" /> Add</button>
      </div>

      <div className="mt-6 grid gap-3">
        {categories.map((c) => (
          <div key={c.id} className="grid grid-cols-1 md:grid-cols-12 items-center gap-2 rounded-2xl glass p-4">
            {c.image_url ? <img src={c.image_url} alt="" className="md:col-span-1 h-12 w-12 rounded-lg object-cover" /> : <div className="md:col-span-1 h-12 w-12 rounded-lg bg-secondary" />}
            <input defaultValue={c.name} onBlur={(e) => update(c.id, { name: e.target.value })} className="input md:col-span-2" placeholder="Name" />
            <input defaultValue={c.slug} onBlur={(e) => update(c.id, { slug: e.target.value })} className="input md:col-span-2" placeholder="Slug" />
            <input defaultValue={c.image_url || ""} onBlur={(e) => update(c.id, { image_url: e.target.value })} className="input md:col-span-3" placeholder="Image URL" />
            <input defaultValue={c.description || ""} onBlur={(e) => update(c.id, { description: e.target.value })} className="input md:col-span-2" placeholder="Description" />
            <input type="number" defaultValue={c.sort_order} onBlur={(e) => update(c.id, { sort_order: Number(e.target.value) })} className="input md:col-span-1" placeholder="Sort" />
            <div className="md:col-span-1 flex gap-2 justify-end">
              <label className="inline-flex items-center gap-1 text-xs"><input type="checkbox" defaultChecked={c.enabled} onChange={(e) => update(c.id, { enabled: e.target.checked })} /></label>
              <button onClick={() => remove(c.id)} className="rounded-md glass p-2 text-destructive-foreground hover:bg-destructive/20"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
      <style>{`.input{width:100%;border-radius:0.75rem;background:color-mix(in oklab,var(--color-card) 70%, transparent);padding:0.5rem 0.75rem;font-size:0.85rem;outline:none;border:1px solid var(--color-border);} .input:focus{border-color:var(--color-primary)}`}</style>
    </div>
  );
}
