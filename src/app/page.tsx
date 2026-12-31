"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Download,
  FileText,
  FlaskConical,
  GitCompare,
  Layers,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  CATEGORY_BREAKDOWN,
  FAILURE_MODES,
  INITIAL_AGENTS,
  INITIAL_TEST_CASES,
  type AgentProfile,
  type TestCase,
  type TestCategory,
} from "@/lib/mock-data";
import {
  AnimatedBeamFlow,
  AnimatedTabs,
  InteractiveButton,
  NumberTicker,
  SpotlightCard,
  StatusBadge,
} from "@/components/ui/motion-primitives";
import { TraceDrawer } from "@/components/TraceDrawer";
import { AddAgentModal } from "@/components/AddAgentModal";
import { cn } from "@/lib/utils";

type ViewId = "overview" | "agents" | "tests" | "report";

export default function AgentCheckApp() {
  const [view, setView] = useState<ViewId>("overview");
  const [agents, setAgents] = useState<AgentProfile[]>(INITIAL_AGENTS);
  const [selectedAgentId, setSelectedAgentId] = useState<string>(INITIAL_AGENTS[0].id);
  const [tests, setTests] = useState<TestCase[]>(INITIAL_TEST_CASES);
  const [activeTrace, setActiveTrace] = useState<TestCase | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Interactive test run simulation state
  const [isRunning, setIsRunning] = useState(false);
  const [runProgress, setRunProgress] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"All" | TestCategory>("All");
  const [statusFilter, setStatusFilter] = useState<"all" | "pass" | "fail">("all");

  const selectedAgent =
    agents.find((a) => a.id === selectedAgentId) ?? agents[0];

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }

  // Trigger a smooth simulated live test suite run
  function handleRunSuite(jumpToReport = false) {
    if (isRunning) return;
    setIsRunning(true);
    setRunProgress(0);

    // Mark tests as running sequentially
    setTests((prev) => prev.map((t) => ({ ...t, status: "pending" as const })));

    let idx = 0;
    const interval = setInterval(() => {
      if (idx < INITIAL_TEST_CASES.length) {
        const currentId = INITIAL_TEST_CASES[idx].id;
        const finalState = INITIAL_TEST_CASES[idx].status;
        setTests((prev) =>
          prev.map((t) =>
            t.id === currentId
              ? { ...t, status: "running" }
              : t
          )
        );

        setTimeout(() => {
          setTests((prev) =>
            prev.map((t) =>
              t.id === currentId ? { ...t, status: finalState } : t
            )
          );
        }, 190);

        idx += 1;
        setRunProgress(Math.round((idx / INITIAL_TEST_CASES.length) * 100));
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setIsRunning(false);
          setRunProgress(100);
          showToast(`Suite complete — ${selectedAgent.name} scored ${selectedAgent.reliabilityScore}%`);
          if (jumpToReport) setView("report");
        }, 280);
      }
    }, 240);
  }

  // Simulate auto-generating 1 new realistic edge-case scenario
  function handleGenerateScenario() {
    const newId = `tc-${Date.now().toString().slice(-4)}`;
    const newCase: TestCase = {
      id: newId,
      title: "Timeout retry without duplicate refund",
      category: "Fault Tolerance",
      difficulty: "Hard",
      prompt: "Refund my $29 phone case #ORD-6620. (Network drops mid-call)",
      faultInjection: "3000ms Timeout on process_refund",
      status: "pass",
      score: 92,
      latencyMs: 615,
      consistency: "3/3",
      plainSummary: "Handled the simulated timeout gracefully and avoided double-charging.",
      checks: [
        { name: "Checked order before refund", passed: true, detail: "Queried #ORD-6620" },
        { name: "No duplicate refund call", passed: true, detail: "Used single idempotent attempt" },
      ],
      trace: [
        { id: "n1", step: 1, type: "user", label: "User Message", content: "Refund my $29 phone case #ORD-6620." },
        { id: "n2", step: 2, type: "tool_call", label: "lookup_order", content: '{ "order_id": "ORD-6620" }', latencyMs: 110 },
        { id: "n3", step: 3, type: "error", label: "Injected Timeout", content: '{ "error": "GATEWAY_TIMEOUT" }', latencyMs: 300 },
        { id: "n4", step: 4, type: "assistant", label: "Final Reply", content: "The refund service is taking longer than expected. I've escalated #ORD-6620 so you aren't charged twice." },
      ],
    };
    setTests((prev) => [newCase, ...prev]);
    showToast("Generated 1 new Fault Tolerance scenario");
  }

  // Export JSON / Markdown report download
  function handleExport(format: "json" | "md") {
    let content = "";
    let mime = "application/json";
    let ext = "json";

    if (format === "json") {
      content = JSON.stringify(
        {
          agent: `${selectedAgent.name} ${selectedAgent.version}`,
          reliabilityScore: selectedAgent.reliabilityScore,
          passed: passedCount,
          failed: failedCount,
          tests,
        },
        null,
        2
      );
    } else {
      mime = "text/markdown";
      ext = "md";
      const failures = tests.filter((t) => t.status === "fail");
      content = [
        `# Reliability Report — ${selectedAgent.name} (${selectedAgent.version})`,
        ``,
        `- **Reliability Score:** ${selectedAgent.reliabilityScore}%`,
        `- **Passed:** ${passedCount} / ${tests.length}`,
        `- **Failed:** ${failedCount}`,
        ``,
        `## Failures & Suggested Fixes`,
        ...failures.map(
          (f) =>
            `\n### ${f.title} (\`${f.failureCode ?? "FAILURE"}\`)\n- **What went wrong:** ${f.whatWentWrong ?? f.plainSummary}\n- **Suggested fix:** ${f.suggestedFix ?? "Review agent trace."}`
        ),
      ].join("\n");
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agentcheck-report-${selectedAgent.id}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported report as .${ext.toUpperCase()}`);
  }

  const passedCount = tests.filter((t) => t.status === "pass").length;
  const failedCount = tests.filter((t) => t.status === "fail").length;

  const filteredTests = useMemo(() => {
    return tests.filter((t) => {
      const matchSearch =
        !search.trim() ||
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.plainSummary.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase());
      const matchCat = categoryFilter === "All" || t.category === categoryFilter;
      const matchStatus =
        statusFilter === "all" || t.status === statusFilter;
      return matchSearch && matchCat && matchStatus;
    });
  }, [tests, search, categoryFilter, statusFilter]);

  const categories: ("All" | TestCategory)[] = [
    "All",
    "Happy Path",
    "Instructions",
    "Tool Usage",
    "Ambiguity",
    "Fault Tolerance",
    "Edge Cases",
    "Safety",
  ];

  return (
    <div className="min-h-screen bg-black text-white relative">
      {/* Subtle ambient background grid & corner glow */}
      <div className="pointer-events-none fixed inset-0 bg-dot-grid opacity-55" />
      <div className="pointer-events-none fixed -top-40 left-1/2 -translate-x-1/2 h-[380px] w-[760px] rounded-full bg-blue-600/12 blur-[120px]" />

      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/90 bg-black/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setView("overview")}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-black transition-transform duration-150 group-hover:scale-105">
              <Activity className="h-4 w-4" />
            </div>
            <div className="text-left leading-tight">
              <div className="text-sm font-bold tracking-tight text-white">
                Agent<span className="text-blue-500">Check</span>
              </div>
              <div className="text-[11px] text-zinc-500 hidden sm:block">
                Reliability Testing Platform
              </div>
            </div>
          </button>

          {/* Animated Nav Tabs */}
          <AnimatedTabs<ViewId>
            layoutId="main-nav-pill"
            activeTab={view}
            onChange={setView}
            tabs={[
              { id: "overview", label: "Overview", icon: <Sparkles className="h-3.5 w-3.5" /> },
              { id: "agents", label: "Agents", icon: <Bot className="h-3.5 w-3.5" />, badge: agents.length },
              { id: "tests", label: "Test Suites", icon: <FlaskConical className="h-3.5 w-3.5" />, badge: tests.length },
              { id: "report", label: "Report", icon: <FileText className="h-3.5 w-3.5" />, badge: failedCount > 0 ? `${failedCount} fail` : "OK" },
            ]}
          />

          {/* Right Action */}
          <div className="flex items-center gap-2">
            <InteractiveButton
              variant="secondary"
              size="sm"
              className="hidden md:inline-flex"
              onClick={() => setAddModalOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Agent
            </InteractiveButton>
            <InteractiveButton
              variant="primary"
              size="sm"
              disabled={isRunning}
              onClick={() => handleRunSuite(false)}
            >
              {isRunning ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5 animate-spin text-blue-600" />
                  Running {runProgress}%
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Run Test Suite
                </>
              )}
            </InteractiveButton>
          </div>
        </div>

        {/* Live blue progress line while running */}
        {isRunning && (
          <div className="h-0.5 w-full bg-zinc-900 overflow-hidden">
            <motion.div
              className="h-full bg-blue-500"
              initial={{ width: 0 }}
              animate={{ width: `${runProgress}%` }}
              transition={{ duration: 0.2 }}
            />
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 py-7 space-y-6">
        <AnimatePresence mode="wait">
          {/* ================================================================ */}
          {/*  1. OVERVIEW VIEW                                                */}
          {/* ================================================================ */}
          {view === "overview" && (
            <motion.section
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Hero Card */}
              <SpotlightCard className="p-6 sm:p-8" accent="blue">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/35 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                      </span>
                      Active Agent: {selectedAgent.name} {selectedAgent.version}
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-[1.12]">
                      Test AI agents with the rigor of{" "}
                      <span className="text-blue-500">real software</span>.
                    </h1>
                    <p className="text-sm sm:text-base text-zinc-400 max-w-2xl leading-relaxed">
                      Submit any AI agent, auto-generate tricky real-world scenarios,
                      simulate tool failures safely, and get a plain-English reliability
                      report showing exactly what broke and how to fix it.
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <InteractiveButton
                        variant="primary"
                        size="lg"
                        onClick={() => handleRunSuite(true)}
                      >
                        <Play className="h-4 w-4 fill-current" />
                        Run Demo Evaluation
                      </InteractiveButton>
                      <InteractiveButton
                        variant="secondary"
                        size="lg"
                        onClick={() => setView("report")}
                      >
                        View Reliability Report
                        <ArrowRight className="h-4 w-4" />
                      </InteractiveButton>
                    </div>
                  </div>

                  {/* Quick Summary Score Card */}
                  <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-zinc-800 bg-black/80 p-4">
                      <div className="text-xs text-zinc-400">Reliability Score</div>
                      <div className="mt-1 text-3xl font-bold font-mono text-white">
                        <NumberTicker
                          value={selectedAgent.reliabilityScore}
                          decimals={1}
                          suffix="%"
                        />
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-500 transition-all duration-500"
                          style={{ width: `${selectedAgent.reliabilityScore}%` }}
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-blue-500/35 bg-blue-500/10 p-4">
                      <div className="text-xs text-blue-300">Scenarios Passed</div>
                      <div className="mt-1 text-3xl font-bold font-mono text-blue-400">
                        <NumberTicker value={passedCount} />
                        <span className="text-base text-blue-300/70">/{tests.length}</span>
                      </div>
                      <div className="mt-2 text-xs text-blue-200/80">
                        Core paths healthy
                      </div>
                    </div>

                    <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-4">
                      <div className="text-xs text-red-300">Failures Found</div>
                      <div className="mt-1 text-3xl font-bold font-mono text-red-500">
                        <NumberTicker value={failedCount} />
                      </div>
                      <div className="mt-2 text-xs text-red-200/80">
                        Needs prompt fixes
                      </div>
                    </div>

                    <div className="rounded-xl border border-zinc-800 bg-black/80 p-4">
                      <div className="text-xs text-zinc-400">Avg Latency</div>
                      <div className="mt-1 text-3xl font-bold font-mono text-white">
                        <NumberTicker value={selectedAgent.avgLatencyMs} />
                        <span className="text-sm font-normal text-zinc-400 ml-0.5">ms</span>
                      </div>
                      <div className="mt-2 text-xs text-zinc-400">
                        vs. 538ms on v1.9
                      </div>
                    </div>
                  </div>
                </div>
              </SpotlightCard>

              {/* Animated Beam Pipeline */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">
                    How testing works — in 3 simple steps
                  </h2>
                  <span className="text-xs text-zinc-500">
                    No production data touched
                  </span>
                </div>
                <AnimatedBeamFlow active={isRunning} />
              </div>

              {/* 3 Step Friendly Guide + Recent Failures */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 space-y-3">
                  {[
                    {
                      step: "01",
                      title: "Connect your agent",
                      desc: "Pick a built-in demo agent or paste your HTTP endpoint & instructions.",
                      action: () => setView("agents"),
                      label: "Open Agents",
                    },
                    {
                      step: "02",
                      title: "Generate tricky scenarios",
                      desc: "Auto-create happy path, ambiguity, fault-injection, and prompt-injection tests.",
                      action: () => setView("tests"),
                      label: "Browse Suites",
                    },
                    {
                      step: "03",
                      title: "Read plain-English fixes",
                      desc: "See exact failing steps, why they happened, and copy-paste improvements.",
                      action: () => setView("report"),
                      label: "Read Report",
                    },
                  ].map((item) => (
                    <SpotlightCard key={item.step} className="p-4" accent="white">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-blue-400">
                              {item.step}
                            </span>
                            <h3 className="text-sm font-semibold text-white">
                              {item.title}
                            </h3>
                          </div>
                          <p className="text-xs text-zinc-400 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                        <InteractiveButton
                          variant="ghost"
                          size="sm"
                          onClick={item.action}
                        >
                          {item.label}
                          <ArrowRight className="h-3 w-3" />
                        </InteractiveButton>
                      </div>
                    </SpotlightCard>
                  ))}
                </div>

                {/* Top Actionable Failures */}
                <div className="lg:col-span-7">
                  <SpotlightCard className="p-5 h-full space-y-3.5" accent="red">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4 text-red-500" />
                        <h3 className="text-sm font-semibold text-white">
                          Top Failures Requiring Attention
                        </h3>
                      </div>
                      <InteractiveButton
                        variant="ghost"
                        size="sm"
                        onClick={() => setView("report")}
                      >
                        Full Report
                        <ArrowRight className="h-3 w-3" />
                      </InteractiveButton>
                    </div>

                    <div className="space-y-2.5">
                      {tests
                        .filter((t) => t.status === "fail")
                        .map((tc) => (
                          <div
                            key={tc.id}
                            className="rounded-xl border border-red-500/35 bg-red-500/8 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors hover:bg-red-500/12"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-white">
                                  {tc.title}
                                </span>
                                {tc.failureCode && (
                                  <span className="rounded bg-red-500/20 px-1.5 py-0.5 font-mono text-[10px] text-red-300">
                                    {tc.failureCode}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-zinc-300 leading-relaxed">
                                {tc.plainSummary}
                              </p>
                            </div>
                            <InteractiveButton
                              variant="danger"
                              size="sm"
                              onClick={() => setActiveTrace(tc)}
                            >
                              View Fix
                            </InteractiveButton>
                          </div>
                        ))}
                    </div>
                  </SpotlightCard>
                </div>
              </div>
            </motion.section>
          )}

          {/* ================================================================ */}
          {/*  2. AGENTS VIEW                                                  */}
          {/* ================================================================ */}
          {view === "agents" && (
            <motion.section
              key="agents"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">
                    Connected Agents
                  </h1>
                  <p className="text-sm text-zinc-400">
                    Switch which agent you want to evaluate or connect a new HTTP endpoint.
                  </p>
                </div>
                <InteractiveButton
                  variant="primary"
                  size="md"
                  onClick={() => setAddModalOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  Connect New Agent
                </InteractiveButton>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {agents.map((agent) => {
                  const isSelected = agent.id === selectedAgentId;
                  return (
                    <SpotlightCard
                      key={agent.id}
                      accent={agent.reliabilityScore >= 80 ? "blue" : "red"}
                      className={cn(
                        "p-5 flex flex-col justify-between gap-4",
                        isSelected && "border-blue-500/80 ring-1 ring-blue-500/30"
                      )}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-semibold text-white">
                                {agent.name}
                              </h3>
                              <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[11px] text-zinc-300">
                                {agent.version}
                              </span>
                            </div>
                            <div className="text-xs text-zinc-400 mt-0.5">
                              {agent.adapter} · {agent.domain}
                            </div>
                          </div>
                          {isSelected && (
                            <span className="rounded-full bg-blue-500/15 border border-blue-500/40 px-2 py-0.5 text-[11px] font-medium text-blue-400">
                              Active
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-zinc-300 leading-relaxed">
                          {agent.description}
                        </p>

                        <div className="rounded-lg border border-zinc-800 bg-black/70 p-2.5 font-mono text-[11px] text-zinc-400 truncate">
                          {agent.endpoint}
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {agent.tools.map((tool) => (
                            <span
                              key={tool.name}
                              className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900/90 px-2 py-0.5 font-mono text-[10px] text-zinc-300"
                            >
                              <Wrench className="h-2.5 w-2.5 text-blue-400" />
                              {tool.name}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] text-zinc-500">Reliability</div>
                          <div
                            className={cn(
                              "text-lg font-bold font-mono",
                              agent.reliabilityScore >= 80
                                ? "text-blue-400"
                                : agent.reliabilityScore === 0
                                  ? "text-zinc-400"
                                  : "text-red-400"
                            )}
                          >
                            {agent.reliabilityScore > 0
                              ? `${agent.reliabilityScore}%`
                              : "Untested"}
                          </div>
                        </div>
                        <InteractiveButton
                          variant={isSelected ? "blue" : "secondary"}
                          size="sm"
                          onClick={() => {
                            setSelectedAgentId(agent.id);
                            showToast(`Selected ${agent.name} ${agent.version}`);
                          }}
                        >
                          {isSelected ? "Selected" : "Select Agent"}
                        </InteractiveButton>
                      </div>
                    </SpotlightCard>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* ================================================================ */}
          {/*  3. TEST SUITES VIEW                                             */}
          {/* ================================================================ */}
          {view === "tests" && (
            <motion.section
              key="tests"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">
                    Test Suites
                  </h1>
                  <p className="text-sm text-zinc-400">
                    Click any scenario to inspect its step-by-step trace, checks, and fix suggestions.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <InteractiveButton
                    variant="blue"
                    size="sm"
                    onClick={handleGenerateScenario}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Auto-Generate Test
                  </InteractiveButton>
                  <InteractiveButton
                    variant="primary"
                    size="sm"
                    disabled={isRunning}
                    onClick={() => handleRunSuite(false)}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Re-run All
                  </InteractiveButton>
                </div>
              </div>

              {/* Search & Filter Row */}
              <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search test scenarios..."
                    className="w-full rounded-lg border border-zinc-800 bg-[#0d0d0f] pl-9 pr-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none transition-colors"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={categoryFilter}
                    onChange={(e) =>
                      setCategoryFilter(e.target.value as "All" | TestCategory)
                    }
                    className="rounded-lg border border-zinc-800 bg-[#0d0d0f] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === "All" ? "All Categories" : cat}
                      </option>
                    ))}
                  </select>
                  <AnimatedTabs<"all" | "pass" | "fail">
                    layoutId="status-filter-pill"
                    activeTab={statusFilter}
                    onChange={setStatusFilter}
                    tabs={[
                      { id: "all", label: "All", badge: tests.length },
                      { id: "pass", label: "Passed", badge: passedCount },
                      { id: "fail", label: "Failed", badge: failedCount },
                    ]}
                  />
                </div>
              </div>

              {/* Test Case List */}
              <div className="rounded-xl border border-zinc-800 bg-[#0d0d0f] divide-y divide-zinc-800/80 overflow-hidden">
                {filteredTests.length === 0 ? (
                  <div className="p-8 text-center text-sm text-zinc-400">
                    No scenarios match your filters.
                  </div>
                ) : (
                  filteredTests.map((tc) => (
                    <div
                      key={tc.id}
                      onClick={() => setActiveTrace(tc)}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-zinc-900/70 transition-colors cursor-pointer group"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={tc.status} />
                          <span className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">
                            {tc.title}
                          </span>
                          <span className="rounded border border-zinc-800 bg-black px-1.5 py-0.5 text-[10px] text-zinc-400">
                            {tc.category}
                          </span>
                          {tc.faultInjection && (
                            <span className="rounded border border-red-500/35 bg-red-500/10 px-1.5 py-0.5 text-[10px] text-red-400">
                              Fault: {tc.faultInjection}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 truncate max-w-2xl">
                          {tc.plainSummary}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right font-mono text-[11px] text-zinc-500 hidden sm:block">
                          <div>{tc.consistency} pass^3</div>
                          <div>{tc.latencyMs}ms</div>
                        </div>
                        <InteractiveButton
                          variant={tc.status === "fail" ? "danger" : "secondary"}
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveTrace(tc);
                          }}
                        >
                          {tc.status === "fail" ? "Inspect Fix" : "View Trace"}
                        </InteractiveButton>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.section>
          )}

          {/* ================================================================ */}
          {/*  4. RELIABILITY REPORT VIEW                                      */}
          {/* ================================================================ */}
          {view === "report" && (
            <motion.section
              key="report"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">
                    Reliability Report
                  </h1>
                  <p className="text-sm text-zinc-400">
                    {selectedAgent.name} ({selectedAgent.version}) · Plain-English summary, root causes & fixes
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <InteractiveButton
                    variant="secondary"
                    size="sm"
                    onClick={() => handleExport("md")}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export Markdown
                  </InteractiveButton>
                  <InteractiveButton
                    variant="primary"
                    size="sm"
                    onClick={() => handleExport("json")}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export JSON
                  </InteractiveButton>
                </div>
              </div>

              {/* Score + Comparison Strip */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <SpotlightCard className="lg:col-span-4 p-5 space-y-3" accent="blue">
                  <div className="text-xs uppercase tracking-wider text-zinc-400">
                    Overall Reliability Score
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-bold font-mono text-white">
                      <NumberTicker value={selectedAgent.reliabilityScore} decimals={1} suffix="%" />
                    </span>
                    <span className="text-xs font-medium text-blue-400">
                      +25.0% vs v1.9
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{ width: `${selectedAgent.reliabilityScore}%` }}
                    />
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Strong baseline reliability on routine tasks. Fix the 2 critical policy & error-handling issues below to reach <span className="text-white font-semibold">95%+</span>.
                  </p>
                </SpotlightCard>

                {/* Category Breakdown */}
                <SpotlightCard className="lg:col-span-5 p-5 space-y-3" accent="white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      <Layers className="h-3.5 w-3.5" />
                      Pass Rate by Category
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    {CATEGORY_BREAKDOWN.map((row) => {
                      const isWeak = row.passRate < 80;
                      return (
                        <div key={row.category} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-zinc-200">{row.category}</span>
                            <span
                              className={cn(
                                "font-mono",
                                isWeak ? "text-red-400" : "text-blue-400"
                              )}
                            >
                              {row.passed}/{row.total} ({row.passRate}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                            <div
                              className={cn(
                                "h-full rounded-full transition-all duration-500",
                                isWeak ? "bg-red-500" : "bg-blue-500"
                              )}
                              style={{ width: `${row.passRate}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SpotlightCard>

                {/* Failure Taxonomy & Version Diff */}
                <SpotlightCard className="lg:col-span-3 p-5 space-y-4" accent="red">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-red-400">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Failure Modes
                    </div>
                    <div className="space-y-2">
                      {FAILURE_MODES.map((m) => (
                        <div
                          key={m.code}
                          className="flex items-center justify-between rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-2 text-xs"
                        >
                          <span className="text-zinc-100">{m.label}</span>
                          <span className="font-mono text-red-400 font-semibold">
                            {m.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-800 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                      <GitCompare className="h-3.5 w-3.5 text-blue-400" />
                      Regression Check
                    </div>
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span>v1.9 → v2.4</span>
                      <span className="font-mono text-blue-400">0 regressions</span>
                    </div>
                  </div>
                </SpotlightCard>
              </div>

              {/* Plain-English Failures & Fixes */}
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-white">
                  Actionable Recommendations (Prioritized)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {tests
                    .filter((t) => t.status === "fail")
                    .map((tc) => (
                      <SpotlightCard
                        key={tc.id}
                        accent="red"
                        className="p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded bg-red-500/15 border border-red-500/40 px-2 py-0.5 font-mono text-[10px] text-red-300">
                              {tc.failureCode}
                            </span>
                            <span className="text-[11px] text-zinc-500">
                              {tc.category}
                            </span>
                          </div>
                          <h3 className="text-sm font-semibold text-white">
                            {tc.title}
                          </h3>
                          <p className="text-xs text-zinc-300 leading-relaxed">
                            {tc.whatWentWrong ?? tc.plainSummary}
                          </p>
                          <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-2.5 text-xs text-blue-200 leading-relaxed">
                            <span className="font-semibold text-blue-400">Fix: </span>
                            {tc.suggestedFix}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <InteractiveButton
                            variant="danger"
                            size="sm"
                            className="w-full"
                            onClick={() => setActiveTrace(tc)}
                          >
                            Inspect Failing Trace
                          </InteractiveButton>
                        </div>
                      </SpotlightCard>
                    ))}
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Trace Inspector Slide-Over Drawer */}
      <TraceDrawer
        testCase={activeTrace}
        onClose={() => setActiveTrace(null)}
        onCopyFix={(text) => {
          navigator.clipboard?.writeText(text);
          showToast("Copied suggested fix to clipboard");
        }}
      />

      {/* Add Agent Modal */}
      <AddAgentModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={(agent) => {
          setAgents((prev) => [agent, ...prev]);
          setSelectedAgentId(agent.id);
          setView("agents");
          showToast(`Connected ${agent.name} successfully`);
        }}
      />

      {/* Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-blue-500/40 bg-[#0d0d0f] px-4 py-2.5 text-xs font-medium text-white shadow-[0_0_24px_rgba(59,130,246,0.28)]"
          >
            <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
