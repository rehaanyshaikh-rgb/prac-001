"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Copy,
  Lightbulb,
  Terminal,
  User,
  Wrench,
  X,
  XCircle,
} from "lucide-react";
import type { TestCase } from "@/lib/mock-data";
import { InteractiveButton, StatusBadge } from "./ui/motion-primitives";
import { cn } from "@/lib/utils";

export function TraceDrawer({
  testCase,
  onClose,
  onCopyFix,
}: {
  testCase: TestCase | null;
  onClose: () => void;
  onCopyFix?: (text: string) => void;
}) {
  return (
    <AnimatePresence>
      {testCase && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm"
          />

          {/* Slide-over panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-xl border-l border-zinc-800 bg-[#08080a] text-white shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-zinc-800 p-5">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={testCase.status} />
                  <span className="rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[11px] text-zinc-300">
                    {testCase.category}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-400">
                    {testCase.latencyMs}ms · {testCase.consistency} consistent
                  </span>
                </div>
                <h2 className="text-base font-semibold tracking-tight text-white">
                  {testCase.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close trace inspector"
                className="rounded-lg border border-zinc-800 bg-zinc-950 p-1.5 text-zinc-400 hover:border-blue-500/60 hover:text-white transition-all cursor-pointer active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Plain-English Failure Explanation + Fix */}
              {testCase.status === "fail" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-red-400">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>What went wrong</span>
                      {testCase.failureCode && (
                        <span className="ml-auto font-mono text-[11px] rounded bg-red-500/20 px-1.5 py-0.5 text-red-300">
                          {testCase.failureCode}
                        </span>
                      )}
                    </div>
                    <p className="text-sm leading-relaxed text-zinc-200">
                      {testCase.whatWentWrong ?? testCase.plainSummary}
                    </p>
                  </div>

                  {testCase.suggestedFix && (
                    <div className="rounded-xl border border-blue-500/40 bg-blue-500/10 p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-blue-400">
                          <Lightbulb className="h-4 w-4 shrink-0" />
                          <span>Suggested improvement</span>
                        </div>
                        {onCopyFix && (
                          <InteractiveButton
                            variant="secondary"
                            size="sm"
                            onClick={() => onCopyFix(testCase.suggestedFix!)}
                          >
                            <Copy className="h-3 w-3" />
                            Copy Fix
                          </InteractiveButton>
                        )}
                      </div>
                      <p className="text-sm leading-relaxed text-zinc-200">
                        {testCase.suggestedFix}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Automated Checks */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Evaluation Checks
                </h3>
                <div className="divide-y divide-zinc-800/80 rounded-xl border border-zinc-800 bg-[#0d0d0f]">
                  {testCase.checks.map((chk, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 p-3 text-xs"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        {chk.passed ? (
                          <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="font-medium text-white">{chk.name}</div>
                          <div className="text-zinc-400 mt-0.5">{chk.detail}</div>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "font-mono text-[11px] shrink-0",
                          chk.passed ? "text-blue-400" : "text-red-400"
                        )}
                      >
                        {chk.passed ? "PASS" : "FAIL"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Execution Trace Timeline */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Step-by-Step Execution Trace
                </h3>
                <div className="relative space-y-2.5 pl-4 border-l border-zinc-800">
                  {testCase.trace.map((ev, i) => {
                    const icon =
                      ev.type === "user" ? (
                        <User className="h-3.5 w-3.5 text-white" />
                      ) : ev.type === "tool_call" ? (
                        <Wrench className="h-3.5 w-3.5 text-blue-400" />
                      ) : ev.type === "tool_result" ? (
                        <Terminal className="h-3.5 w-3.5 text-zinc-300" />
                      ) : ev.type === "error" ? (
                        <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
                      ) : (
                        <Bot className="h-3.5 w-3.5 text-blue-300" />
                      );

                    return (
                      <motion.div
                        key={ev.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className={cn(
                          "relative rounded-xl border p-3 text-xs space-y-1.5",
                          ev.flagged
                            ? "border-red-500/50 bg-red-500/10"
                            : "border-zinc-800 bg-[#0d0d0f]"
                        )}
                      >
                        <span
                          className={cn(
                            "absolute -left-[21px] top-3.5 h-2.5 w-2.5 rounded-full border-2 border-black",
                            ev.flagged ? "bg-red-500" : ev.type === "tool_call" ? "bg-blue-500" : "bg-zinc-600"
                          )}
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-medium text-white">
                            {icon}
                            <span>
                              #{ev.step} · {ev.label}
                            </span>
                          </div>
                          {ev.latencyMs !== undefined && (
                            <span className="font-mono text-[11px] text-zinc-500">
                              {ev.latencyMs}ms
                            </span>
                          )}
                        </div>
                        <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-zinc-300 bg-black/60 rounded-lg border border-zinc-800/80 p-2">
                          {ev.content}
                        </pre>
                        {ev.flagReason && (
                          <div className="text-[11px] font-medium text-red-400 flex items-center gap-1.5">
                            <AlertTriangle className="h-3 w-3 shrink-0" />
                            {ev.flagReason}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-zinc-800 p-4 flex items-center justify-between gap-3 bg-[#0a0a0c]">
              <div className="text-xs text-zinc-400">
                Score:{" "}
                <span
                  className={cn(
                    "font-mono font-semibold",
                    testCase.status === "pass" ? "text-blue-400" : "text-red-400"
                  )}
                >
                  {testCase.score}/100
                </span>
              </div>
              <InteractiveButton variant="primary" size="sm" onClick={onClose}>
                Done
              </InteractiveButton>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
