import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-xl border border-[#26372C] bg-[#0A120D] px-3.5 py-2 text-sm text-[#F5F7F5] placeholder:text-[#6E7A72] transition-colors focus-visible:outline-none focus-visible:border-[#00C853] focus-visible:ring-1 focus-visible:ring-[#00C853] disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[96px] w-full rounded-xl border border-[#26372C] bg-[#0A120D] px-3.5 py-2.5 text-sm text-[#F5F7F5] placeholder:text-[#6E7A72] transition-colors focus-visible:outline-none focus-visible:border-[#00C853] focus-visible:ring-1 focus-visible:ring-[#00C853] disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "flex h-10 w-full rounded-xl border border-[#26372C] bg-[#0A120D] px-3.5 py-2 text-sm text-[#F5F7F5] transition-colors focus-visible:outline-none focus-visible:border-[#00C853] focus-visible:ring-1 focus-visible:ring-[#00C853] disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";

export { Input };
