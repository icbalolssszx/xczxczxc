import { useState } from "react";
import { useRealtimeTable } from "@/hooks/use-realtime";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

export default function AdminPaymentMethods() {
  const { data: methods } = useRealtimeTable<any>("payment_methods", { order: "sort_order" });
  const [name, setName] = useState("");
  const [link, setLink] = useState("");

  const add = async () => {
    if (!name.trim()) return toast.error("Name is required");
    const { error } = await supabase.from("payment_methods").insert({
      name: name.trim(),
      link: link.trim() || null,
      sort_order: methods.length + 1,
    });
    if (error) return toast.error(error.message);
    setName(""); setLink("");
    toast.success("Payment method added");
  };
  const update = async (id: string, patch: any) => {
    const { error } = await supabase.from("payment_methods").update(patch).eq("id", id);
    if (error) toast.error(error.message);
  };
  const remove = async (id: string) => {
    if (!confirm("Remove this payment method?")) return;
    const { error } = await supabase.from("payment_methods").delete().eq("id", id);
    if (error) toast.error(error.message);
  };

  return (
    <div className="pb-24">
      <h1 className="font-heading text-3xl font-bold">Payment Methods</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Add custom payment options (e.g. Card, Gift Card, PayPal reseller). Provide a link where customers buy a code, and they'll submit that code back to you for manual confirmation.
      </p>

      <div className="mt-6 space-y-3">
        {methods.length === 0 && (
          <div className="rounded-2xl glass p-6 text-center text-sm text-muted-foreground">
            No custom payment methods yet. Add one below.
          </div>
        )}
        {methods.map((m) => (
          <div key={m.id} className="rounded-2xl glass p-4 space-y-2">
            <div className="grid gap-2 md:grid-cols-12">
              <input
                defaultValue={m.name}
                onBlur={(e) => update(m.id, { name: e.target.value })}
                placeholder="Method name (e.g. Card)"
                className="input md:col-span-3"
              />
              <input
                defaultValue={m.description || ""}
                onBlur={(e) => update(m.id, { description: e.target.value })}
                placeholder="Short description (shown at checkout)"
                className="input md:col-span-4"
              />
              <input
                defaultValue={m.link || ""}
                onBlur={(e) => update(m.id, { link: e.target.value })}
                placeholder="https://reseller.com/buy-code"
                className="input md:col-span-4 font-mono text-xs"
              />
              <div className="md:col-span-1 flex items-center justify-end gap-2">
                <label className="inline-flex items-center gap-1 text-xs" title="Enabled">
                  <input
                    type="checkbox"
                    defaultChecked={m.enabled}
                    onChange={(e) => update(m.id, { enabled: e.target.checked })}
                  />
                </label>
                <button
                  onClick={() => remove(m.id)}
                  className="rounded-md glass p-2 hover:bg-destructive/20"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <textarea
              defaultValue={m.instructions || ""}
              onBlur={(e) => update(m.id, { instructions: e.target.value })}
              placeholder="Instructions shown on the payment page (e.g. 'Click the link, purchase a code, then paste it below.')"
              className="input w-full min-h-[70px]"
            />
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl glass-strong p-4">
        <div className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Add new method</div>
        <div className="grid gap-2 md:grid-cols-6">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name (e.g. Card)" className="input md:col-span-2" />
          <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Buy-code link (optional)" className="input md:col-span-3" />
          <button onClick={add} className="btn-hero inline-flex items-center justify-center gap-1 rounded-lg px-4 py-2 text-sm">
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
      </div>

      <style>{`.input{width:100%;border-radius:0.75rem;background:color-mix(in oklab,var(--color-card) 70%, transparent);padding:0.5rem 0.75rem;font-size:0.85rem;outline:none;border:1px solid var(--color-border);} .input:focus{border-color:var(--color-primary)}`}</style>
    </div>
  );
}
