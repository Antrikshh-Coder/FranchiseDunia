export default function Loading() {
  return (
    <main
      role="status"
      aria-label="Loading page"
      className="mx-auto min-h-screen max-w-7xl px-4 pt-28 sm:px-6 lg:px-8"
    >
      <div className="h-9 w-2/3 max-w-md animate-pulse rounded-xl bg-slate-200" />
      <div className="mt-4 h-5 w-full max-w-xl animate-pulse rounded-lg bg-slate-200" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        ))}
      </div>
    </main>
  );
}
