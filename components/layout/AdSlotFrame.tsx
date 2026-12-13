import type { ReactNode } from "react";
import type { AdPlacement } from "@/lib/monetization/adsense";

export interface AdSlotFrameProps {
  placement: AdPlacement;
  template?: string;
  label: string;
}

export function AdSlotFrame({ placement, template, label, children }: AdSlotFrameProps & { children?: ReactNode }) {
  return (
    <aside
      className={`ad-slot ad-placement-${placement}${children ? " ad-slot-live" : ""}`}
      data-ad-placeholder={children ? undefined : "true"}
      data-ad-placement={placement}
      data-ad-template={template}
      data-ad-mode={children ? "live" : "placeholder"}
      aria-label={label}
    >
      {children ?? <span>Advertisements</span>}
    </aside>
  );
}
