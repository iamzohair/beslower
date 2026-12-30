export default function LoadState({ data, error, onRetry, label }) {
  if (error) {
    return (
      <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pink/40 bg-blush px-4 py-3 text-sm">
        <span>Could not load {label}. {error}</span>
        <button type="button" onClick={onRetry} className="btn-pink !px-4 !py-2">Retry</button>
      </div>
    );
  }
  if (data) return null;
  return <p role="status" className="animate-pulse text-sm text-soft">Loading {label}…</p>;
}
