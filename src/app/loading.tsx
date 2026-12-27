export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="h-[72px] w-full animate-pulse border-b border-slate-100 bg-slate-50" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-4 lg:col-span-6">
          <div className="h-7 w-56 animate-pulse rounded-full bg-teal-50" />
          <div className="h-14 w-full animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-14 w-3/4 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-20 w-full animate-pulse rounded-2xl bg-slate-50" />
          <div className="flex gap-3 pt-2">
            <div className="h-12 w-44 animate-pulse rounded-2xl bg-teal-100/70" />
            <div className="h-12 w-44 animate-pulse rounded-2xl bg-emerald-100/70" />
          </div>
        </div>
        <div className="aspect-[16/10] animate-pulse rounded-[28px] bg-slate-100 lg:col-span-6" />
      </div>
    </div>
  );
}
