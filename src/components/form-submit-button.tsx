"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";

export function FormSubmitButton({
  children,
  className = "",
  pendingText = "Working…",
  disabled = false,
}: {
  children: ReactNode;
  className?: string;
  pendingText?: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      aria-busy={pending}
      className={`${className} disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {pending ? <><LoaderCircle size={15} className="mr-1 inline animate-spin" />{pendingText}</> : children}
    </button>
  );
}
