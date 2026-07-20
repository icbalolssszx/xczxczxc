import { useSiteSetting } from "@/hooks/use-realtime";
import { DiscIcon as Discord, Mail, MessageCircle } from "lucide-react";

export default function Contact() {
  const f = useSiteSetting<any>("footer", { discord_url: "" });
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="mb-10 text-center">
        <div className="text-xs uppercase tracking-widest text-primary-glow">Get in touch</div>
        <h1 className="mt-2 font-heading text-4xl font-bold md:text-5xl">Contact Us</h1>
        <p className="mt-3 text-muted-foreground">For fastest support, hop into our Discord — staff respond 24/7.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <a href={f.discord_url || "#"} target="_blank" rel="noreferrer" className="rounded-2xl glass card-hover p-6 text-center">
          <Discord className="mx-auto h-7 w-7 text-primary-glow" />
          <div className="mt-3 font-heading text-lg font-bold">Discord</div>
          <div className="mt-1 text-sm text-muted-foreground">Live community & support</div>
        </a>
        <div className="rounded-2xl glass card-hover p-6 text-center">
          <MessageCircle className="mx-auto h-7 w-7 text-primary-glow" />
          <div className="mt-3 font-heading text-lg font-bold">Tickets</div>
          <div className="mt-1 text-sm text-muted-foreground">Open via Discord</div>
        </div>
        <div className="rounded-2xl glass card-hover p-6 text-center">
          <Mail className="mx-auto h-7 w-7 text-primary-glow" />
          <div className="mt-3 font-heading text-lg font-bold">Email</div>
          <div className="mt-1 text-sm text-muted-foreground">support@stellaware.lol</div>
        </div>
      </div>
    </div>
  );
}
