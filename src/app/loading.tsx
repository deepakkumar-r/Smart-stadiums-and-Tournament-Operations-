import { LoadingSkeleton } from '@/components/ui/loading-skeleton';

export default function Loading() {
  return (
    <main className="min-h-screen px-6 py-8 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1600px] space-y-6">
        <LoadingSkeleton className="h-16 w-56" />
        <LoadingSkeleton className="h-[32rem]" />
        <div className="grid gap-5 xl:grid-cols-4">
          <LoadingSkeleton className="h-28" />
          <LoadingSkeleton className="h-28" />
          <LoadingSkeleton className="h-28" />
          <LoadingSkeleton className="h-28" />
        </div>
      </div>
    </main>
  );
}
