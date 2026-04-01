export function SkeletonCard() {
  return (
    <div
      className="glass-card flex flex-col overflow-hidden"
      aria-hidden="true"
    >
      {/* Image placeholder */}
      <div className="shimmer m-[10px] aspect-square rounded-[10px]" />

      {/* Text placeholders */}
      <div className="px-5 pt-1 pb-4 flex flex-col gap-2">
        <div className="shimmer h-[11px] w-[40%] rounded" />
        <div className="shimmer h-[14px] w-[90%] rounded" />
        <div className="shimmer h-[14px] w-[65%] rounded" />
        <div className="shimmer h-[18px] w-[45%] rounded mt-[2px]" />
      </div>
    </div>
  );
}
