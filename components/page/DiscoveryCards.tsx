import Link from "next/link";
import type { DiscoveryLink } from "@/content/discovery";
import { SiteIcon } from "@/components/layout/SiteIcon";

export function DiscoveryCardContent({ href, title, description, meta }: DiscoveryLink) {
  return (
    <>
      <SiteIcon href={href} size={20} />
      <span className="catalog-card-copy">
        <strong>{title}</strong>
        <span>{description}</span>
        {meta && <small>{meta}</small>}
      </span>
    </>
  );
}

export function DiscoveryCards({ items, className = "" }: { items: DiscoveryLink[]; className?: string }) {
  return (
    <div className={`discovery-grid ${className}`.trim()}>
      {items.map((item) => (
        <Link className="discovery-card catalog-card" key={item.href} href={item.href}>
          <DiscoveryCardContent {...item} />
        </Link>
      ))}
    </div>
  );
}
