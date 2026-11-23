import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

import clsx from "clsx";

interface ButtonStyleProps {
  children: ReactNode;
  variant?: "primary" | "secondary" | "inverse";
  className?: string;
}

type ButtonProps = ButtonStyleProps & (
  | (ButtonHTMLAttributes<HTMLButtonElement> & { href?: never })
  | (AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
);

export default function Button({
  children,
  variant = "primary",
  className,
  ...props
}: ButtonProps) {
  const classes = clsx(
    "inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-300",
    {
      "bg-[#005CAA] text-white hover:bg-[#004b8c]": variant === "primary",
      "border border-[#005CAA] text-[#005CAA] hover:bg-[#005CAA] hover:text-white":
        variant === "secondary",
      "bg-white text-(--color-primary) hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white":
        variant === "inverse",
    },
    className
  );

  if (props.href !== undefined) {
    return (
      <a {...props} className={classes}>
        {children}
      </a>
    );
  }

  return (
    <button {...props} className={classes}>
      {children}
    </button>
  );
}
