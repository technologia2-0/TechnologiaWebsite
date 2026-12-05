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
        "bg-[#00A859] text-white font-semibold hover:bg-[#00944E] border border-emerald-400/20 shadow-sm",
      secondary:
        "bg-[#1A1E22] text-[#F5F6F7] hover:bg-[#23282E] border border-[#2C3137]",
      outline:
        "border border-[#2C3137] bg-transparent hover:border-[#49515A] hover:bg-[#131619] text-[#F5F6F7]",
      ghost: "hover:bg-[#131619] hover:text-[#F5F6F7] text-[#9BA3AB]",
      glass:
        "bg-[#131619]/85 backdrop-blur-md border border-white/12 hover:border-white/25 hover:bg-[#1A1E22] text-[#F5F6F7]",
      danger:
        "bg-amber-950/90 text-amber-100 hover:bg-amber-900 border border-amber-500/40",
    };

    const sizes = {
      default: "h-10 px-4 py-2",
      sm: "h-8 rounded-lg px-3 text-xs",
      lg: "h-11 rounded-lg px-6 text-sm",
      icon: "h-10 w-10",
    };

    return (
      <Comp
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A859] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070809] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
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
