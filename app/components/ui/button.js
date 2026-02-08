"use client";

import React from "react";
// simple class joiner to avoid extra dependency
const join = (...parts) => parts.filter(Boolean).join(' ');

export function Button({ children, className = "", variant = "default", size = "md", ...props }) {
  const base = "inline-flex items-center justify-center font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2";

  // Theme-aware variants using Tailwind tokens defined in tailwind.config
  const variants = {
    default: "bg-clay text-white hover:bg-burnt",
    outline: "border border-clay bg-white text-clay hover:bg-clay/5",
    ghost: "bg-transparent text-clay hover:bg-clay/10"
  };

  const sizes = {
    sm: "px-3 py-1 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base"
  };

  return (
    <button
      {...props}
      className={join(base, variants[variant] || variants.default, sizes[size] || sizes.md, className)}
    >
      {children}
    </button>
  );
}

export default Button;
