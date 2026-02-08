"use client";

import React from "react";

export function Card({ children, className = "", ...props }) {
  // Default card uses soft paper background and rounded corners matching theme
  const base = 'rounded-2xl bg-cream/80 backdrop-blur-sm shadow-lg border border-sand/60';
  return (
    <div {...props} className={`${base} ${className}`}>
      {children}
    </div>
  );
}

export function CardContent({ children, className = "", ...props }) {
  const base = 'p-4';
  return (
    <div {...props} className={`${base} ${className}`}>
      {children}
    </div>
  );
}

export default Card;
