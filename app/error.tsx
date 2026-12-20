"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Application error:", error.message);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink px-6 text-center">
      <p className="kicker">Something went wrong</p>
      <h1 className="display mt-5 text-[clamp(3rem,11vw,8rem)] text-bone">CUT TO BLACK</h1>
      <p className="mt-6 max-w-md text-sm leading-relaxed text-mist">
        The page could not load. Try again. If you were sending a form, your details were not lost by you — just send it once more.
      </p>
      <p className="mt-3 font-mono text-[0.56rem] uppercase tracking-[0.18em] text-mist/70">
        Site owner: open /api/health to check the database connection.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary">Try again</button>
        <Link href="/" className="btn-ghost">Back to home</Link>
      </div>
    </div>
  );
}
