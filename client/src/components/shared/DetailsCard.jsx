import { Frame, FrameHeader, FramePanel, FrameTitle } from "@/components/reui/frame";
import { FadeIn } from "@/components/shared/FadeIn";

// The quiet facts of a record, in the column on the right, or below the work on a small screen: an icon and the label
// on the left, the value beside it. details: { label, value, icon, hint, action }, only label and value are needed.
// action: a button that belongs to the fact. text: a longer text below them
export function DetailsCard({ title = "Details", details, text }) {
  return (
    <FadeIn as="section" className="min-w-0">
      <Frame>
        <FrameHeader className="min-h-12 justify-center py-2">
          <FrameTitle>{title}</FrameTitle>
        </FrameHeader>
        <FramePanel className="p-0">
          <dl className="px-card py-2">
            {details.map((detail) => (
              <DetailRow key={detail.label} detail={detail} />
            ))}
          </dl>
          {text?.trim() ? (
            <p className="border-t px-card py-3 wrap-anywhere whitespace-pre-wrap text-muted-foreground">{text.trim()}</p>
          ) : null}
        </FramePanel>
      </Frame>
    </FadeIn>
  );
}

// One fact of the card
function DetailRow({ detail }) {
  const { label, value, icon: Icon, hint, action } = detail;

  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-baseline gap-x-3 py-1.5">
      <dt className="flex items-baseline gap-2 text-xs text-muted-foreground">
        {Icon ? <Icon className="size-4 shrink-0 self-center text-primary" aria-hidden="true" /> : null}
        {label}
      </dt>
      <dd className="min-w-0 wrap-anywhere">
        {value}
        {hint ? <span className="block text-xs text-muted-foreground">{hint}</span> : null}
        {action ? <span className="block pt-1.5">{action}</span> : null}
      </dd>
    </div>
  );
}
