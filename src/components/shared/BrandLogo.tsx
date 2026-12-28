import Link from "next/link";
import { Droplet } from "lucide-react";
import { cn } from "cn";

interface BrandLogoProps {
  href?: string;
  className?: string;
  /** Renders only the droplet mark (compact headers). */
  iconOnly?: boolean;
}

/**
 * VitalDrop wordmark: crimson droplet mark + two-tone logotype.
 * Links to `/` unless another href is provided.
 */
export function BrandLogo({ href = "/", className, iconOnly = false }: BrandLogoProps) {
  return (
    <Link
      href={href}
      aria-label="VitalDrop home"
      className={cn(
        "group inline-flex items-center gap-2.5 outline-none focus-visible:ring-3 focus-visible:ring-[#B91C1C]/25 rounded-lg",
        className
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2] transition-colors group-hover:bg-[#FDECEC]">
        <Droplet
          className="size-5 text-[#B91C1C]"
          strokeWidth={2.4}
          fill="currentColor"
          fillOpacity={0.15}
        />
      </span>
      {!iconOnly && (
        <span className="font-heading text-xl leading-none font-extrabold tracking-tight text-[#0F172A]">
          Vital<span className="text-[#B91C1C]">Drop</span>
        </span>
      )}
    </Link>
  );
}
