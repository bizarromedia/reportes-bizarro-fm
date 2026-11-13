export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl animate-pulse space-y-6 px-4 py-10 sm:px-6">
      <div className="h-9 w-64 rounded-lg bg-slate-200" />
      <div className="h-36 rounded-2xl bg-white ring-1 ring-slate-200" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 rounded-2xl bg-white ring-1 ring-slate-200" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="h-96 rounded-2xl bg-white ring-1 ring-slate-200" />
        <div className="h-96 rounded-2xl bg-white ring-1 ring-slate-200" />
      </div>
    </main>
  );
}
