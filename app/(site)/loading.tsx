export default function SiteLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink" role="status" aria-label="Loading">
      <div className="text-center">
        <p className="text-[0.95rem] font-black uppercase tracking-[0.42em] text-bone">O N 1 Y™</p>
        <div className="mx-auto mt-5 h-px w-28 overflow-hidden bg-white/15">
          <div className="h-full w-1/2 animate-pulse bg-ember" />
        </div>
      </div>
    </div>
  );
}
