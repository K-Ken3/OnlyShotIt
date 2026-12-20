"use client";

type DeleteButtonProps = {
  action: (formData: FormData) => Promise<void>;
  id: number;
  label?: string;
  message?: string;
  className?: string;
};

/** Small form with a confirmation prompt for destructive actions. */
export default function DeleteButton({ action, id, label = "Delete", message = "Delete this item? This cannot be undone.", className }: DeleteButtonProps) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
      className="inline"
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className={className ?? "rounded-full border border-red-500/40 px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-red-300 transition-colors hover:bg-red-500/15"}
      >
        {label}
      </button>
    </form>
  );
}
