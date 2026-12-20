import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink px-6 text-center">
      <p className="kicker">Error 404</p>
      <h1 className="display mt-5 text-[clamp(3.5rem,14vw,10rem)] text-bone">SCENE MISSING</h1>
      <p className="mt-6 max-w-md text-sm leading-relaxed text-mist">
        This page is not in the edit. Go back to the start and keep exploring the work.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Back to home</Link>
        <Link href="/work" className="btn-ghost">Explore work</Link>
      </div>
    </div>
  );
}
