"use client";

import { useActionState, type ReactNode } from "react";
import type { ActionState } from "@/lib/forms";
import { cn } from "@/lib/format";

type StateFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: ReactNode;
  className?: string;
  submitLabel?: string;
  pendingLabel?: string;
  showSubmit?: boolean;
  submitClassName?: string;
  footer?: ReactNode;
};

/** Client wrapper around a server action with pending and error/success states. */
export default function StateForm({
  action,
  children,
  className,
  submitLabel = "Save changes",
  pendingLabel = "Saving…",
  showSubmit = true,
  submitClassName,
  footer,
}: StateFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className={className}>
      {children}
      {state.error && (
        <p role="alert" className="mt-5 border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="mt-5 border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {state.success}
        </p>
      )}
      {(footer || showSubmit) && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {showSubmit && (
            <button type="submit" disabled={pending} className={cn("btn-primary btn-sm", submitClassName)}>
              {pending ? pendingLabel : submitLabel}
            </button>
          )}
          {footer}
        </div>
      )}
    </form>
  );
}
