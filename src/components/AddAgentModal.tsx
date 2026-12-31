"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Plus, X } from "lucide-react";
import type { AgentProfile } from "@/lib/mock-data";
import { InteractiveButton } from "./ui/motion-primitives";

export function AddAgentModal({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (agent: AgentProfile) => void;
}) {
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("Customer Support");
  const [endpoint, setEndpoint] = useState("https://api.myapp.com/agent/run");
  const [prompt, setPrompt] = useState(
    "You are a helpful AI assistant. Follow company policy and ask clarifying questions when details are missing."
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      id: `agent-${Date.now()}`,
      name: name.trim(),
      version: "v1.0",
      domain,
      description: `Custom ${domain.toLowerCase()} agent connected via HTTP Webhook.`,
      endpoint: endpoint.trim() || "sandbox://custom",
      adapter: "HTTP Webhook",
      systemPrompt: prompt.trim(),
      tools: [
        { name: "search_records", description: "Search relevant domain records." },
        { name: "escalate_to_human", description: "Hand off complex or risky requests." },
      ],
      reliabilityScore: 0,
      lastRun: "Not run yet",
      passCount: 0,
      failCount: 0,
      avgLatencyMs: 0,
      trend: 0,
    });
    setName("");
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-zinc-800 bg-[#0d0d0f] p-6 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-black">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">Connect an AI Agent</h2>
                  <p className="text-xs text-zinc-400">
                    Add your endpoint and instructions to start testing.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-zinc-800 p-1.5 text-zinc-400 hover:text-white hover:border-blue-500/60 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1.5 block">
                  <span className="text-xs font-medium text-zinc-300">Agent Name</span>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Refund Helper"
                    className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none transition-colors"
                  />
                </label>
                <label className="space-y-1.5 block">
                  <span className="text-xs font-medium text-zinc-300">Category</span>
                  <select
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none transition-colors"
                  >
                    <option>Customer Support</option>
                    <option>Internal Operations</option>
                    <option>Data Analysis</option>
                    <option>Sales & Booking</option>
                  </select>
                </label>
              </div>

              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-zinc-300">
                  Agent Endpoint URL
                </span>
                <input
                  value={endpoint}
                  onChange={(e) => setEndpoint(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none transition-colors"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-zinc-300">
                  System Instructions
                </span>
                <textarea
                  rows={3}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs leading-relaxed text-white placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none transition-colors resize-none"
                />
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <InteractiveButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={onClose}
                >
                  Cancel
                </InteractiveButton>
                <InteractiveButton type="submit" variant="primary" size="sm">
                  <Plus className="h-3.5 w-3.5" />
                  Add Agent
                </InteractiveButton>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
