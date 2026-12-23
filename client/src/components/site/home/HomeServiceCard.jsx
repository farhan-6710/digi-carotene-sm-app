import { CheckCircle2 } from "lucide-react";

import { getServiceIcon } from "@/utils/site/publicIcons";

// One service of the agency
export function HomeServiceCard({ service }) {
  const Icon = getServiceIcon(service.icon);

  return (
    <div className="rounded-2xl border bg-card p-6">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl raised-icon [--face:var(--primary)] text-primary-foreground">
        {/* eslint-disable-next-line react-hooks/static-components -- icon component picked from a fixed map, not created per render */}
        <Icon className="size-6" />
      </div>
      <h3 className="mt-4 section-title text-foreground">{service.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
      <ul className="mt-6 space-y-2.5">
        {service.features.map((feature) => (
          <li key={feature} className="flex items-center gap-2 text-xs text-muted-foreground">
            <CheckCircle2 className="size-4 shrink-0 text-primary" />
            {feature}
          </li>
        ))}
      </ul>
    </div>
  );
}
