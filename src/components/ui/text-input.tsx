import type { InputHTMLAttributes } from "react";

export function TextInput({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`min-w-0 rounded-md border border-input-line bg-surface px-4 py-3 text-base text-fg shadow-sm placeholder:text-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 ${className}`}
      {...props}
    />
  );
}
