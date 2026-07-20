import { useState, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { adminLogin } from "@/lib/admin-auth";
import { toast } from "sonner";
import { Lock, Sparkles } from "lucide-react";

export default function AdminLogin() {
  const nav = useNavigate();
  const [u, setU] = useState("");
  const [p, setP] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (adminLogin(u, p)) {
      toast.success("Welcome back, admin.");
      nav("/admin/dashboard");
    } else {
      toast.error("Invalid credentials");
    }
  };

  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center px-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-2xl glass-strong p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-glow">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <div className="font-display text-2xl font-black text-gradient">STELLAWARE</div>
          <div className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">Admin Control Panel</div>
        </div>
        <label className="text-xs uppercase tracking-widest text-muted-foreground">Username</label>
        <input value={u} onChange={(e) => setU(e.target.value)} className="mt-1 mb-4 w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:border-primary" autoFocus />
        <label className="text-xs uppercase tracking-widest text-muted-foreground">Password</label>
        <input type="password" value={p} onChange={(e) => setP(e.target.value)} className="mt-1 mb-6 w-full rounded-xl glass px-4 py-3 text-sm outline-none focus:border-primary" />
        <button type="submit" className="btn-hero inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm">
          <Lock className="h-4 w-4" /> Sign In
        </button>
      </form>
    </div>
  );
}
