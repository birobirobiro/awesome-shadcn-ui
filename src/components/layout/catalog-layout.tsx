import type { ReactNode } from "react";

import { SponsorRail } from "@/components/sponsor-rail";
import { cn } from "@/lib/utils";

export function CatalogLayout({
  children,
  contentClassName,
}: {
  children: ReactNode;
  contentClassName?: string;
}) {
  return (
    <div className="shell pb-(--section-gap)">
      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_16rem] xl:gap-12">
        <div className={cn("min-w-0", contentClassName)}>{children}</div>
        <SponsorRail />
      </div>
    </div>
  );
}
