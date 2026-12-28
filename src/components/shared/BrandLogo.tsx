import Link from "next/link";
import { Droplet } from "lucide-react";
import { cn } from "cn";

interface BrandLogoProps {
  href?: string;
  className?: string;
  /** Renders only the droplet mark (compact headers). */
  iconOnly?: boolean;
  /** `light` is for the crimson brand panel (white text). */
  variant?: "default" | "light";
}

/**
 * VitalDrop wordmark: crimson droplet mark + two-tone logotype.
 * Links to `/` unless another href is provided.
 */
export function BrandLogo({
  href = "/",
  className,
  iconOnly = false,
  variant = "default",
}: BrandLogoProps) {
  const isLight = variant === "light";

  return (
    <Link
      href={href}
      aria-label="VitalDrop home"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-[#B91C1C]/25",
        className
      )}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-xl border transition-colors",
          isLight
            ? "border-white/25 bg-white/15 group-hover:bg-white/25"
            : "border-[#FECACA] bg-[#FEF2F2] group-hover:bg-[#FDECEC]"
        )}
      >
        <Droplet
          className={cn("size-5", isLight ? "text-white" : "text-[#B91C1C]")}
          strokeWidth={2.4}
          fill="currentColor"
          fillOpacity={0.15}
        />
      </span>
      {!iconOnly && (
        <span
          className={cn(
            "font-heading text-xl leading-none font-extrabold tracking-tight",
            isLight ? "text-white" : "text-[#0F172A]"
          )}
        >
          Vital
          <span className={isLight ? "text-[#FECACA]" : "text-[#B91C1C]"}>Drop</span>
        </span>
      )}
    </Link>
  );
}
