import React, { ButtonHTMLAttributes } from "react";

type Size = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  size?: Size;
  text: string;
  isLoading?: boolean;
  loadingComponent?: React.ReactNode;
};

export default function Button({
  size = "md",
  text,
  isLoading,
  loadingComponent,
  ...props
}: ButtonProps) {
  const sizeClasses = {
    sm: "gap-x-1.5 px-2.5 py-1.5",
    md: "gap-x-1.5 px-3 py-2",
    lg: "gap-x-2 px-3.5 py-2.5",
  };

  return (
    <button
      {...props}
      className={`${props.className} ${
        isLoading ? "bg-red-700 dark:bg-red-800" : ""
      } ${
        sizeClasses[size]
      } inline-flex items-center justify-center rounded-md bg-red-600 active:bg-red-700 text-sm font-semibold text-white shadow-xs hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 dark:bg-red-700 dark:active:bg-red-800 dark:shadow-none dark:hover:bg-red-600 dark:focus-visible:outline-red-400`}
    >
      {loadingComponent}
      {text}
    </button>
  );
}
