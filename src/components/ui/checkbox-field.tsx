import type { InputHTMLAttributes } from "react";

export function CheckboxField({ label, ...props }: { label: string } & Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" className="h-4 w-4 accent-brand" {...props} />
      {label}
    </label>
  );
}
