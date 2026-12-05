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
        "bg-gradient-to-r from-[#008F52] to-[#00C853] text-[#050806] font-bold hover:from-[#00A85E] hover:to-[#39FF88] border border-[#39FF88]/40 shadow-[0_0_24px_rgba(0,200,83,0.28)] hover:shadow-[0_0_32px_rgba(57,255,136,0.38)]",
      secondary:
        "bg-[#16231A] text-[#F5F7F5] hover:bg-[#1E3024] border border-[#26372C]",
      outline:
        "border border-[#26372C] bg-[#0A120D]/70 hover:border-[#00C853]/70 hover:bg-[#008F52]/15 text-[#F5F7F5]",
      ghost: "hover:bg-[#16231A]/70 hover:text-[#F5F7F5] text-[#A3ADA5]",
      glass:
        "bg-[#101B14]/75 backdrop-blur-md border border-[#AEB8B1]/20 hover:border-[#00C853]/60 hover:bg-[#16231A] text-[#F5F7F5]",
      danger:
        "bg-amber-950/90 text-amber-100 hover:bg-amber-900 border border-amber-500/40",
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
          "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C853] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050806] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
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
