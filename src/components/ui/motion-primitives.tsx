"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { Bot, ShieldCheck, Wrench } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  SpotlightCard — Aceternity UI inspired mouse-tracking radial glow card    */
/* -------------------------------------------------------------------------- */
interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accent?: "blue" | "red" | "white";
}

export function SpotlightCard({
  children,
  className,
  accent = "blue",
  onMouseMove,
  ...props
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const [hovered, setHovered] = useState(false);

  const glowColor =
    accent === "red"
      ? "rgba(239, 68, 68, 0.16)"
      : accent === "white"
        ? "rgba(255, 255, 255, 0.08)"
        : "rgba(59, 130, 246, 0.14)";

  const borderHover =
    accent === "red"
      ? "hover:border-red-500/50"
      : accent === "white"
        ? "hover:border-zinc-500"
        : "hover:border-blue-500/50";

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={(e) => {
        if (ref.current) {
          const rect = ref.current.getBoundingClientRect();
          setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        }
        onMouseMove?.(e);
      }}
      className={cn(
        "relative overflow-hidden rounded-xl border border-zinc-800 bg-[#0d0d0f] transition-colors duration-200",
        borderHover,
        className
      )}
      {...props}
    >
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  InteractiveButton — Magic UI shimmer + Hover.dev lift + spring press      */
/* -------------------------------------------------------------------------- */
interface InteractiveButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "blue" | "danger" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
}

export function InteractiveButton({
  children,
  className,
  variant = "primary",
  size = "md",
  ...props
}: InteractiveButtonProps) {
  const variantClasses = {
    primary:
      "shimmer-btn bg-white text-black font-semibold hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(59,130,246,0.38)] active:translate-y-0 active:scale-[0.97]",
    blue: "shimmer-btn-dark bg-blue-600 text-white font-semibold hover:bg-blue-500 hover:-translate-y-0.5 hover:shadow-[0_0_22px_rgba(59,130,246,0.45)] active:translate-y-0 active:scale-[0.97]",
    danger:
      "shimmer-btn-dark bg-red-600 text-white font-semibold hover:bg-red-500 hover:-translate-y-0.5 hover:shadow-[0_0_20px_rgba(239,68,68,0.42)] active:translate-y-0 active:scale-[0.97]",
    secondary:
      "border border-zinc-800 bg-[#111113] text-white font-medium hover:-translate-y-0.5 hover:border-blue-500/70 hover:bg-zinc-900 hover:shadow-[0_0_16px_rgba(59,130,246,0.22)] active:translate-y-0 active:scale-[0.97]",
    ghost:
      "text-zinc-400 font-medium hover:text-white hover:bg-zinc-900 active:scale-[0.97]",
  }[variant];

  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
    md: "px-4 py-2 text-sm rounded-lg gap-2",
    lg: "px-5 py-2.5 text-sm rounded-xl gap-2",
  }[size];

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap cursor-pointer transition-all duration-150 ease-out disabled:opacity-50 disabled:pointer-events-none select-none",
        variantClasses,
        sizeClasses,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*  NumberTicker — Magic UI inspired animated numeric readout                 */
/* -------------------------------------------------------------------------- */
export function NumberTicker({
  value,
  decimals = 0,
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}) {
  const spring = useSpring(0, { stiffness: 75, damping: 18 });
  const display = useTransform(spring, (v) => `${v.toFixed(decimals)}${suffix}`);

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span className={cn("tabular-nums", className)}>{display}</motion.span>;
}

/* -------------------------------------------------------------------------- */
/*  AnimatedTabs — Animate UI / Framer Motion sliding pill indicator          */
/* -------------------------------------------------------------------------- */
export interface TabItem<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  badge?: number | string;
}

export function AnimatedTabs<T extends string>({
  tabs,
  activeTab,
  onChange,
  layoutId = "nav-pill",
  className,
}: {
  tabs: TabItem<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  layoutId?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-[#0d0d0f] p-1 overflow-x-auto max-w-full",
        className
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors duration-150",
              active ? "text-black" : "text-zinc-400 hover:text-white"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-white shadow-sm"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {tab.icon}
              {tab.label}
              {tab.badge !== undefined && (
                <span
                  className={cn(
                    "px-1.5 py-0.2 rounded-full font-mono text-[11px]",
                    active
                      ? "bg-black/10 text-black"
                      : "bg-zinc-800 text-zinc-300"
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  AnimatedBeamFlow — Magic UI inspired pipeline diagram                     */
/* -------------------------------------------------------------------------- */
export function AnimatedBeamFlow({ active = false }: { active?: boolean }) {
  return (
    <div className="relative w-full rounded-xl border border-zinc-800 bg-[#08080a] p-4 sm:p-5 overflow-hidden">
      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-2">
        {/* Node 1: Agent */}
        <div className="flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-[#111113] px-3.5 py-2.5 w-full sm:w-auto">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-black shrink-0">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-semibold text-white">Your AI Agent</div>
            <div className="text-[11px] text-zinc-400">Prompts & tools</div>
          </div>
        </div>

        {/* Beam 1 */}
        <div className="hidden sm:flex flex-1 items-center px-1">
          <svg viewBox="0 0 120 12" className="w-full h-3 overflow-visible">
            <line
              x1="0"
              y1="6"
              x2="120"
              y2="6"
              stroke="#27272a"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="0"
              y1="6"
              x2="120"
              y2="6"
              stroke={active ? "#60a5fa" : "#3b82f6"}
              strokeWidth="2"
              strokeLinecap="round"
              className="animate-beam"
            />
          </svg>
        </div>

        {/* Node 2: Sandbox */}
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 w-full sm:w-auto transition-all duration-300",
            active
              ? "border-blue-500 bg-blue-500/10 animate-glow-blue"
              : "border-zinc-800 bg-[#111113]"
          )}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shrink-0">
            <Wrench className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-semibold text-white">Mock Sandbox</div>
            <div className="text-[11px] text-blue-300">Fault injection & traces</div>
          </div>
        </div>

        {/* Beam 2 */}
        <div className="hidden sm:flex flex-1 items-center px-1">
          <svg viewBox="0 0 120 12" className="w-full h-3 overflow-visible">
            <line
              x1="0"
              y1="6"
              x2="120"
              y2="6"
              stroke="#27272a"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="0"
              y1="6"
              x2="120"
              y2="6"
              stroke={active ? "#f87171" : "#ef4444"}
              strokeWidth="2"
              strokeLinecap="round"
              className="animate-beam"
              style={{ animationDelay: "0.9s" }}
            />
          </svg>
        </div>

        {/* Node 3: Report */}
        <div className="flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-[#111113] px-3.5 py-2.5 w-full sm:w-auto">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white shrink-0">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-semibold text-white">Evaluator</div>
            <div className="text-[11px] text-zinc-400">Score, causes & fixes</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  StatusBadge — Crisp high-contrast status indicator                        */
/* -------------------------------------------------------------------------- */
export function StatusBadge({
  status,
}: {
  status: "pass" | "fail" | "running" | "pending";
}) {
  if (status === "pass") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-400">
        <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
        Passed
      </span>
    );
  }
  if (status === "fail") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/10 px-2 py-0.5 text-[11px] font-medium text-red-400">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        Failed
      </span>
    );
  }
  if (status === "running") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/50 bg-blue-500/15 px-2 py-0.5 text-[11px] font-medium text-blue-300">
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-400" />
        </span>
        Running
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-400">
      <span className="h-1.5 w-1.5 rounded-full bg-zinc-500" />
      Pending
    </span>
  );
}
