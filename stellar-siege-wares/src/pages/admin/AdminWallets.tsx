import { useState } from "react";
import { useRealtimeTable } from "@/hooks/use-realtime";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

export default function AdminWallets() {
  const { data: wallets } = useRealtimeTable<any>("crypto_wallets", { order: "sort_order" });
  const [coin, setCoin] = useState(""); const [symbol, setSymbol] = useState(""); const [network, setNetwork] = useState("");

  const add = async () => {
    if (!coin || !symbol) return toast.error("Coin name and symbol required");
    const { error } = await supabase.from("crypto_wallets").insert({ coin, symbol: symbol.toUpperCase(), network, sort_order: wallets.length + 1 });
    if (error) return toast.error(error.message);
    setCoin(""); setSymbol(""); setNetwork("");
  };
  const update = async (id: string, patch: any) => {
    const { error } = await supabase.from("crypto_wallets").update(patch).eq("id", id);
    if (error) toast.error(error.message);
  };
  const remove = async (id: string) => {
    if (!confirm("Remove this wallet?")) return;
    const { error } = await supabase.from("crypto_wallets").delete().eq("id", id);
    if (error) toast.error(error.message);
  };

  return (
    <div className="pb-24">
      <h1 className="font-heading text-3xl font-bold">Crypto Wallets</h1>
      <p className="mt-1 text-sm text-muted-foreground">Customers see only enabled wallets that have an address set.</p>

      <div className="mt-6 grid gap-3">
        {wallets.map((w) => (
          <div key={w.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 rounded-2xl glass p-4">
            <input defaultValue={w.coin} onBlur={(e) => update(w.id, { coin: e.target.value })} className="input md:col-span-2" placeholder="Coin" />
            <input defaultValue={w.symbol} onBlur={(e) => update(w.id, { symbol: e.target.value.toUpperCase() })} className="input md:col-span-1" placeholder="SYM" />
            <input defaultValue={w.network || ""} onBlur={(e) => update(w.id, { network: e.target.value })} className="input md:col-span-2" placeholder="Network" />
            <input defaultValue={w.address || ""} onBlur={(e) => update(w.id, { address: e.target.value })} className="input md:col-span-6 font-mono text-xs" placeholder="Wallet address" />
            <div className="md:col-span-1 flex items-center gap-2 justify-end">
              <label className="inline-flex items-center gap-1 text-xs"><input type="checkbox" defaultChecked={w.enabled} onChange={(e) => update(w.id, { enabled: e.target.checked })} /></label>
              <button onClick={() => remove(w.id)} className="rounded-md glass p-2 text-destructive-foreground hover:bg-destructive/20"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl glass-strong p-4">
        <div className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Add new coin</div>
        <div className="grid gap-2 md:grid-cols-4">
          <input value={coin} onChange={(e) => setCoin(e.target.value)} placeholder="Coin (e.g. Bitcoin)" className="input" />
          <input value={symbol} onChange={(e) => setSymbol(e.target.value)} placeholder="Symbol (BTC)" className="input" />
          <input value={network} onChange={(e) => setNetwork(e.target.value)} placeholder="Network (optional)" className="input" />
          <button onClick={add} className="btn-hero inline-flex items-center justify-center gap-1 rounded-lg px-4 py-2 text-sm"><Plus className="h-4 w-4" /> Add</button>
        </div>
      </div>
      <style>{`.input{width:100%;border-radius:0.75rem;background:color-mix(in oklab,var(--color-card) 70%, transparent);padding:0.5rem 0.75rem;font-size:0.85rem;outline:none;border:1px solid var(--color-border);} .input:focus{border-color:var(--color-primary)}`}</style>
    </div>
  );
}
