import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
  fullWidth?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      "bg-taxi-yellow text-ink border-ink hover:bg-[#F7C52F] shadow-[4px_4px_0_#171717] hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none",
    secondary:
      "bg-orange text-white border-ink hover:bg-[#FF7040] shadow-[4px_4px_0_#171717] hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none",
    ghost:
      "bg-transparent text-ink border-ink hover:bg-ink hover:text-white",
  };

  const sizes = {
    sm: "h-10 px-4 text-sm",
    md: "h-12 px-5 text-base",
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center border-2 font-black transition-all duration-150 ${sizes[size]} ${variants[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    />
  );
}
