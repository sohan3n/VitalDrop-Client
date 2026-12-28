"use client";

import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

interface FormFieldProps {
  htmlFor?: string;
  label: ReactNode;
  /** Inline validation message — shown instead of the hint. */
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

/** Label + control + inline error/hint, used by every VitalDrop auth form. */
export function FormField({
  htmlFor,
  label,
  error,
  hint,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor} className="text-[#334155]">
        {label}
      </Label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-[#DC2626]">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-[#94A3B8]">{hint}</p>
      ) : null}
    </div>
  );
}
