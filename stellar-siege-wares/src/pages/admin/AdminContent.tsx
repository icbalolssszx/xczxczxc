import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRealtimeTable } from "@/hooks/use-realtime";
import { toast } from "sonner";
import { Plus, Trash2, Save } from "lucide-react";

export default function AdminContent() {
  const { data: settings } = useRealtimeTable<any>("site_settings");
  const { data: navLinks } = useRealtimeTable<any>("nav_links", { order: "sort_order" });
  const { data: announcements } = useRealtimeTable<any>("announcements", { order: "sort_order" });

  const get = (key: string) => settings.find((s) => s.key === key)?.value || {};

  const [hero, setHero] = useState<any>({});
  const [brand, setBrand] = useState<any>({});
  const [footer, setFooter] = useState<any>({});
  const [stats, setStats] = useState<{ items: { label: string; value: string }[] }>({ items: [] });

  useEffect(() => {
    setHero(get("hero")); setBrand(get("brand")); setFooter(get("footer"));
    const s = get("stats"); setStats({ items: Array.isArray(s?.items) ? s.items : [] });
    /* eslint-disable-next-line */
  }, [settings]);

  const saveSetting = async (key: string, value: any) => {
    const { error } = await supabase.from("site_settings").upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) return toast.error(error.message);
    toast.success("Saved — live now");
  };

  return (
    <div className="space-y-10 pb-24">
      <div>
        <h1 className="font-heading text-3xl font-bold">Site Content</h1>
        <p className="mt-1 text-sm text-muted-foreground">Edit the live site. Changes propagate to every visitor in real time.</p>
      </div>

      <Section title="Hero">
        <Field label="Title"><input value={hero.title || ""} onChange={(e) => setHero({ ...hero, title: e.target.value })} className="input" /></Field>
        <Field label="Subtitle"><input value={hero.subtitle || ""} onChange={(e) => setHero({ ...hero, subtitle: e.target.value })} className="input" /></Field>
        <Field label="CTA text"><input value={hero.cta_text || ""} onChange={(e) => setHero({ ...hero, cta_text: e.target.value })} className="input" /></Field>
        <Field label="CTA link"><input value={hero.cta_link || ""} onChange={(e) => setHero({ ...hero, cta_link: e.target.value })} className="input" /></Field>
        <Field label="Background image URL" full><input value={hero.background_image || ""} onChange={(e) => setHero({ ...hero, background_image: e.target.value })} className="input" /></Field>
        <SaveButton onClick={() => saveSetting("hero", hero)} />
      </Section>

      <Section title="Brand">
        <Field label="Brand name"><input value={brand.name || ""} onChange={(e) => setBrand({ ...brand, name: e.target.value })} className="input" /></Field>
        <Field label="Logo URL"><input value={brand.logo_url || ""} onChange={(e) => setBrand({ ...brand, logo_url: e.target.value })} className="input" /></Field>
        <Field label="Tagline" full><input value={brand.tagline || ""} onChange={(e) => setBrand({ ...brand, tagline: e.target.value })} className="input" /></Field>
        <SaveButton onClick={() => saveSetting("brand", brand)} />
      </Section>

      <Section title="Footer">
        <Field label="Footer text" full><input value={footer.text || ""} onChange={(e) => setFooter({ ...footer, text: e.target.value })} className="input" /></Field>
        <Field label="Discord URL" full><input value={footer.discord_url || ""} onChange={(e) => setFooter({ ...footer, discord_url: e.target.value })} className="input" /></Field>
        <SaveButton onClick={() => saveSetting("footer", footer)} />
      </Section>

      <Section title="Homepage Stats">
        <div className="md:col-span-2 grid gap-2">
          {(stats.items || []).map((it, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2">
              <input
                value={it.value}
                onChange={(e) => {
                  const items = [...stats.items]; items[idx] = { ...items[idx], value: e.target.value }; setStats({ items });
                }}
                placeholder="Value (e.g. 12,500+)"
                className="input col-span-4"
              />
              <input
                value={it.label}
                onChange={(e) => {
                  const items = [...stats.items]; items[idx] = { ...items[idx], label: e.target.value }; setStats({ items });
                }}
                placeholder="Label (e.g. Active Users)"
                className="input col-span-7"
              />
              <button
                onClick={() => setStats({ items: stats.items.filter((_, i) => i !== idx) })}
                className="col-span-1 rounded-md glass p-2 text-destructive-foreground hover:bg-destructive/20"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            onClick={() => setStats({ items: [...(stats.items || []), { value: "", label: "" }] })}
            className="inline-flex items-center gap-1 self-start rounded-lg glass px-3 py-2 text-xs hover:border-primary"
          >
            <Plus className="h-3 w-3" /> Add stat
          </button>
        </div>
        <SaveButton onClick={() => saveSetting("stats", stats)} />
      </Section>

      <NavLinksEditor links={navLinks} />
      <AnnouncementsEditor announcements={announcements} />


      <style>{`.input{width:100%;border-radius:0.75rem;background:color-mix(in oklab,var(--color-card) 70%, transparent);padding:0.5rem 0.75rem;font-size:0.85rem;outline:none;border:1px solid var(--color-border);} .input:focus{border-color:var(--color-primary)}`}</style>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl glass p-6">
      <h2 className="font-heading text-xl font-bold">{title}</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-2">{children}</div>
    </section>
  );
}
function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return <div className={full ? "md:col-span-2" : ""}><label className="mb-1 block text-[11px] uppercase tracking-widest text-muted-foreground">{label}</label>{children}</div>;
}
function SaveButton({ onClick }: { onClick: () => void }) {
  return <div className="md:col-span-2"><button onClick={onClick} className="btn-hero inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm"><Save className="h-4 w-4" /> Save</button></div>;
}

function NavLinksEditor({ links }: { links: any[] }) {
  const [label, setLabel] = useState(""); const [href, setHref] = useState("");
  const add = async () => {
    if (!label || !href) return;
    const { error } = await supabase.from("nav_links").insert({ label, href, sort_order: links.length + 1 });
    if (error) return toast.error(error.message);
    setLabel(""); setHref("");
  };
  const update = async (id: string, patch: any) => { const { error } = await supabase.from("nav_links").update(patch).eq("id", id); if (error) toast.error(error.message); };
  const remove = async (id: string) => { const { error } = await supabase.from("nav_links").delete().eq("id", id); if (error) toast.error(error.message); };
  return (
    <Section title="Navigation Links">
      <div className="md:col-span-2 grid gap-2">
        {links.map((l) => (
          <div key={l.id} className="grid grid-cols-12 gap-2">
            <input defaultValue={l.label} onBlur={(e) => update(l.id, { label: e.target.value })} className="input col-span-4" />
            <input defaultValue={l.href} onBlur={(e) => update(l.id, { href: e.target.value })} className="input col-span-5" />
            <input type="number" defaultValue={l.sort_order} onBlur={(e) => update(l.id, { sort_order: Number(e.target.value) })} className="input col-span-1" />
            <label className="col-span-1 inline-flex items-center gap-1 text-xs"><input type="checkbox" defaultChecked={l.enabled} onChange={(e) => update(l.id, { enabled: e.target.checked })} /></label>
            <button onClick={() => remove(l.id)} className="col-span-1 rounded-md glass p-2 text-destructive-foreground hover:bg-destructive/20"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <div className="grid grid-cols-12 gap-2 pt-2 border-t border-border">
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Label" className="input col-span-4" />
          <input value={href} onChange={(e) => setHref(e.target.value)} placeholder="/path or https://..." className="input col-span-6" />
          <button onClick={add} className="btn-hero col-span-2 inline-flex items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs"><Plus className="h-3 w-3" /> Add</button>
        </div>
      </div>
    </Section>
  );
}

function AnnouncementsEditor({ announcements }: { announcements: any[] }) {
  const [msg, setMsg] = useState("");
  const add = async () => {
    if (!msg) return;
    const { error } = await supabase.from("announcements").insert({ message: msg, sort_order: announcements.length + 1 });
    if (error) return toast.error(error.message);
    setMsg("");
  };
  const update = async (id: string, patch: any) => { const { error } = await supabase.from("announcements").update(patch).eq("id", id); if (error) toast.error(error.message); };
  const remove = async (id: string) => { const { error } = await supabase.from("announcements").delete().eq("id", id); if (error) toast.error(error.message); };
  return (
    <Section title="Announcement Banner">
      <div className="md:col-span-2 grid gap-2">
        {announcements.map((a) => (
          <div key={a.id} className="grid grid-cols-12 gap-2">
            <input defaultValue={a.message} onBlur={(e) => update(a.id, { message: e.target.value })} className="input col-span-9" />
            <label className="col-span-2 inline-flex items-center gap-1 text-xs"><input type="checkbox" defaultChecked={a.enabled} onChange={(e) => update(a.id, { enabled: e.target.checked })} /> enabled</label>
            <button onClick={() => remove(a.id)} className="col-span-1 rounded-md glass p-2 text-destructive-foreground hover:bg-destructive/20"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <div className="grid grid-cols-12 gap-2 pt-2 border-t border-border">
          <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="New announcement..." className="input col-span-10" />
          <button onClick={add} className="btn-hero col-span-2 inline-flex items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs"><Plus className="h-3 w-3" /> Add</button>
        </div>
      </div>
    </Section>
  );
}
