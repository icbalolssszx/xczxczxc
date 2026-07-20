import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="text-center">
        <div className="font-display text-8xl font-black text-gradient">404</div>
        <h2 className="mt-3 font-heading text-2xl font-bold">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn-hero mt-6 inline-flex rounded-xl px-6 py-3 text-sm">Go home</Link>
      </div>
    </div>
  );
}
