import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  variant?: "default" | "outline" | "ghost" | "glass" | "secondary" | "danger";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    const variants = {
      default:
        "bg-[#C62828] text-white hover:bg-[#A61E1E] border border-[#EF4444]/30 shadow-[0_0_24px_rgba(198,40,40,0.3)]",
      secondary:
        "bg-[#1D1D1D] text-white hover:bg-[#262626] border border-[#303030]",
      outline:
        "border border-[#303030] bg-transparent hover:border-[#C62828]/70 hover:bg-[#C62828]/10 text-white",
      ghost: "hover:bg-white/5 hover:text-white text-[#A1A1AA]",
      glass:
        "bg-[#151515]/80 backdrop-blur-md border border-white/10 hover:border-[#C62828]/50 hover:bg-[#1D1D1D] text-white",
      danger:
        "bg-[#8B0000] text-white hover:bg-[#6E0000] border border-red-500/40",
    };

    const sizes = {
      default: "h-10 px-4 py-2",
      sm: "h-8 rounded-lg px-3 text-xs",
      lg: "h-12 rounded-xl px-7 text-base",
      icon: "h-10 w-10",
    };

    return (
      <Comp
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C62828] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090909] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
