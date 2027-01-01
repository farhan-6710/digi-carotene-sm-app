import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { StatCardBar } from "@/components/shared/StatCardBar";
import { StatCardTrend } from "@/components/shared/StatCardTrend";

// The picture at the bottom of a number card. picture: from buildNumberPictures, undefined while its list loads
export function NumberPicture({ picture }) {
  if (!picture) {
    return (
      <LoadingSkeleton>
        <div className="h-14 rounded-md" />
      </LoadingSkeleton>
    );
  }
  if (picture.parts) return <StatCardBar parts={picture.parts} />;

  return (
    <>
      <StatCardTrend label={picture.trend.caption} points={picture.trend.points} />
      <p className="mt-1 text-xs text-muted-foreground">{picture.trend.caption}</p>
    </>
  );
}
