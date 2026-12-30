"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

export interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "section" | "li";
}

/** Subtle, accessible scroll-in reveal (disabled for reduced-motion users). */
export function Reveal({ children, className, delay = 0, y = 10 }: RevealProps) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export interface HoverLiftProps {
  children: ReactNode;
  className?: string;
  lift?: number;
  delay?: number;
}

/** Subtle hover lift for cards. */
export function HoverLift({ children, className, lift = 2, delay = 0 }: HoverLiftProps) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay, ease: EASE }}
      whileHover={{ y: -lift, transition: { duration: 0.18, ease: "easeOut" } }}
    >
      {children}
    </motion.div>
  );
}
