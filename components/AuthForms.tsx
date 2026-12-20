"use client";

import { useActionState, useState } from "react";
import { loginAction, registerClientAction } from "@/lib/actions/auth";
import { cn } from "@/lib/format";

type AuthFormsProps = { next?: string };

export default function AuthForms({ next = "" }: AuthFormsProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loginState, loginFormAction, loginPending] = useActionState(loginAction, {});
  const [registerState, registerFormAction, registerPending] = useActionState(registerClientAction, {});

  return (
    <div className="mt-8">
      <div className="mb-8 grid grid-cols-2 border border-white/15 p-1" role="tablist" aria-label="Account access">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => setMode("login")}
          className={cn("py-2.5 font-mono text-[0.6rem] uppercase tracking-[0.22em] transition-colors", mode === "login" ? "bg-bone text-black" : "text-bone/60 hover:text-bone")}
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          onClick={() => setMode("register")}
          className={cn("py-2.5 font-mono text-[0.6rem] uppercase tracking-[0.22em] transition-colors", mode === "register" ? "bg-bone text-black" : "text-bone/60 hover:text-bone")}
        >
          Client sign up
        </button>
      </div>

      {mode === "login" ? (
        <>
          <h1 className="display text-4xl text-bone md:text-5xl">WELCOME BACK.</h1>
          <p className="mt-4 text-sm leading-relaxed text-bone/60">
            Sign in to your client workspace, or to the studio dashboard if you are part of the O N 1 Y team.
          </p>
          <form action={loginFormAction} className="mt-8 space-y-6">
            <input type="hidden" name="next" value={next} />
            <div>
              <label className="label" htmlFor="login-email">Email</label>
              <input id="login-email" name="email" type="email" required autoComplete="email" className="field" placeholder="you@example.com" />
            </div>
            <div>
              <label className="label" htmlFor="login-password">Password</label>
              <input id="login-password" name="password" type="password" required autoComplete="current-password" className="field" placeholder="••••••••" />
            </div>
            {loginState.error && (
              <p role="alert" className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {loginState.error}
              </p>
            )}
            <button type="submit" disabled={loginPending} className="btn-primary w-full">
              {loginPending ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </>
      ) : (
        <>
          <h1 className="display text-4xl text-bone md:text-5xl">CLIENT ACCESS.</h1>
          <p className="mt-4 text-sm leading-relaxed text-bone/60">
            Create an account with the same email you used for your booking. You will see your project status, previews, final files, payments and receipts. The studio team signs in with the form on the left.
          </p>
          <form action={registerFormAction} className="mt-8 space-y-6">
            <div>
              <label className="label" htmlFor="reg-name">Full name</label>
              <input id="reg-name" name="name" type="text" required autoComplete="name" className="field" placeholder="Your name" />
            </div>
            <div>
              <label className="label" htmlFor="reg-email">Email</label>
              <input id="reg-email" name="email" type="email" required autoComplete="email" className="field" placeholder="you@example.com" />
            </div>
            <div>
              <label className="label" htmlFor="reg-phone">Phone / WhatsApp (optional)</label>
              <input id="reg-phone" name="phone" type="tel" autoComplete="tel" className="field" placeholder="+250 7XX XXX XXX" />
            </div>
            <div>
              <label className="label" htmlFor="reg-password">Password (8+ characters)</label>
              <input id="reg-password" name="password" type="password" required minLength={8} autoComplete="new-password" className="field" placeholder="Choose a strong password" />
            </div>
            {registerState.error && (
              <p role="alert" className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {registerState.error}
              </p>
            )}
            <button type="submit" disabled={registerPending} className="btn-primary w-full">
              {registerPending ? "Creating account…" : "Create client account"}
            </button>
          </form>
          <button type="button" onClick={() => setMode("login")} className="mt-4 text-xs text-bone/50 underline hover:text-bone">
            I already have an account — sign in
          </button>
        </>
      )}

      <p className="mt-8 border-t border-white/10 pt-5 text-xs leading-relaxed text-mist">
        Studio team members sign in with the <button type="button" onClick={() => setMode("login")} className="text-ember underline">sign in</button> tab. Access is role-based: admins manage everything; editors manage content and bookings.
      </p>
    </div>
  );
}
