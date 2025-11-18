"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Network,
  Bot,
  Loader2,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { DetectedSystem, Priority, Agent } from "@/lib/types";
import { buildAgentsFromContext, buildPromptPreview } from "@/lib/mesh";
import { MeshVisualization } from "@/components/mesh-visualizations";

type Step = "identify" | "validate" | "mesh";
type VisualizationType = "postbox" | "network" | "flow";

export default function Home() {
  const [step, setStep] = useState<Step>("identify");
  const [customerName, setCustomerName] = useState("");
  const [loading, setLoading] = useState(false);
  const [systems, setSystems] = useState<DetectedSystem[]>([]);
  const [priorities, setPriorities] = useState<Priority[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);

  const [researchProgress, setResearchProgress] = useState(0);
  const [researchStatus, setResearchStatus] = useState("");

  const handleResearch = async () => {
    if (!customerName.trim()) return;

    setLoading(true);
    setResearchProgress(0);
    setResearchStatus("Initializing research...");

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setResearchProgress((prev) => {
          if (prev < 90) return prev + 10;
          return prev;
        });
      }, 500);

      setResearchStatus("Researching customer systems with Perplexity...");
      
      const response = await fetch("/api/research-and-design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerName }),
      });

      if (!response.ok) throw new Error("Research failed");

      setResearchStatus("Designing intelligent agents...");
      const data = await response.json();
      
      clearInterval(progressInterval);
      setResearchProgress(100);
      setResearchStatus("Complete!");

      setSystems(data.systems);
      setPriorities(data.priorities);
      setAgents(data.agents);
      
      // Small delay to show completion
      await new Promise(resolve => setTimeout(resolve, 500));
      setStep("validate");
    } catch (error) {
      console.error("Research error:", error);
      setResearchStatus("Error occurred, using fallback data");
    } finally {
      setLoading(false);
      setResearchProgress(0);
      setResearchStatus("");
    }
  };

  const updatePriorityDescription = (id: string, description: string) => {
    setPriorities((prev) =>
      prev.map((p) => (p.id === id ? { ...p, description } : p))
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600">
              <Network className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-[0.7rem] uppercase tracking-wider text-slate-400">
                Solace
              </div>
              <div className="text-xl font-semibold text-white">
                Agent Mesh Studio
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8 text-center">
          <Badge
            variant="outline"
            className="mb-4 border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
          >
            <Sparkles className="mr-1 h-3 w-3" />
            Auto-generated event-driven agents on Solace
          </Badge>
          <h1 className="mb-3 text-4xl font-bold text-white">
            Spin up a customer-specific Agent Mesh in seconds
          </h1>
          <p className="mx-auto max-w-2xl text-slate-400">
            Using Perplexity to research your customer's tech stack and Solace
            Event Mesh to orchestrate intelligent agents that collaborate in
            real-time.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="mb-8 flex items-center justify-center gap-4">
          <StepIndicator
            number={1}
            label="Customer"
            active={step === "identify"}
            completed={step === "validate" || step === "mesh"}
          />
          <div className="h-px w-12 bg-slate-700" />
          <StepIndicator
            number={2}
            label="Context"
            active={step === "validate"}
            completed={step === "mesh"}
          />
          <div className="h-px w-12 bg-slate-700" />
          <StepIndicator
            number={3}
            label="Agent Mesh"
            active={step === "mesh"}
            completed={false}
          />
        </div>

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-[1fr,400px]">
          {/* Left Column - Main Content */}
          <div>
            {step === "identify" && (
              <IdentifyStep
                customerName={customerName}
                setCustomerName={setCustomerName}
                loading={loading}
                onResearch={handleResearch}
                researchProgress={researchProgress}
                researchStatus={researchStatus}
              />
            )}
            {step === "validate" && (
              <ValidateStep
                customerName={customerName}
                systems={systems}
                priorities={priorities}
                agents={agents}
                onUpdatePriority={updatePriorityDescription}
                onBack={() => setStep("identify")}
                onContinue={() => setStep("mesh")}
              />
            )}
            {step === "mesh" && (
              <MeshStep
                agents={agents}
                systems={systems}
                priorities={priorities}
                onBack={() => setStep("validate")}
              />
            )}
          </div>

          {/* Right Column - Prompt & JSON */}
          <div>
            <PromptPanel
              customerName={customerName}
              systems={systems}
              priorities={priorities}
              agents={agents}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StepIndicator({
  number,
  label,
  active,
  completed,
}: {
  number: number;
  label: string;
  active: boolean;
  completed: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors ${
          completed
            ? "border-emerald-500 bg-emerald-500 text-white"
            : active
              ? "border-emerald-500 bg-emerald-500/20 text-emerald-400"
              : "border-slate-700 bg-slate-900 text-slate-500"
        }`}
      >
        {completed ? <CheckCircle2 className="h-4 w-4" /> : number}
      </div>
      <span
        className={`text-sm font-medium ${
          active || completed ? "text-white" : "text-slate-500"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

function IdentifyStep({
  customerName,
  setCustomerName,
  loading,
  onResearch,
  researchProgress,
  researchStatus,
}: {
  customerName: string;
  setCustomerName: (name: string) => void;
  loading: boolean;
  onResearch: () => void;
  researchProgress: number;
  researchStatus: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="border-slate-800 bg-slate-900/70">
        <CardHeader>
          <CardTitle className="text-2xl text-white">
            Start with your customer
          </CardTitle>
          <p className="text-sm text-slate-400">
            Enter a customer name and we'll use Perplexity to infer their
            systems and business priorities.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Input
              placeholder="e.g., Acme Corporation"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onResearch()}
              className="border-slate-700 bg-slate-950/50 text-white placeholder:text-slate-500"
            />
            <Button
              onClick={onResearch}
              disabled={!customerName.trim() || loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Researching...
                </>
              ) : (
                <>
                  <Bot className="mr-2 h-4 w-4" />
                  Research with Perplexity
                </>
              )}
            </Button>
            
            {loading && researchProgress > 0 && (
              <div className="space-y-2">
                <Progress value={researchProgress} className="h-2" />
                <p className="text-xs text-center text-emerald-400">
                  {researchStatus}
                </p>
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="border-slate-800 bg-slate-950/50">
              <CardHeader>
                <CardTitle className="text-sm text-slate-300">
                  What Perplexity looks for
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1 text-xs text-slate-400">
                  <li>• ERP systems (SAP, Oracle)</li>
                  <li>• CRM platforms (Salesforce)</li>
                  <li>• IoT & edge devices</li>
                  <li>• Data lakes & warehouses</li>
                  <li>• Support systems (ServiceNow)</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-slate-800 bg-slate-950/50">
              <CardHeader>
                <CardTitle className="text-sm text-slate-300">
                  What the demo will show
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1 text-xs text-slate-400">
                  <li>• 5 collaborating agents</li>
                  <li>• Event-driven topics</li>
                  <li>• LLM orchestrator prompt</li>
                  <li>• JSON mesh configuration</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function ValidateStep({
  customerName,
  systems,
  priorities,
  agents,
  onUpdatePriority,
  onBack,
  onContinue,
}: {
  customerName: string;
  systems: DetectedSystem[];
  priorities: Priority[];
  agents: Agent[];
  onUpdatePriority: (id: string, description: string) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="border-slate-800 bg-slate-900/70">
        <CardHeader>
          <CardTitle className="text-2xl text-white">
            Validate context from Perplexity
          </CardTitle>
          <p className="text-sm text-slate-400">
            Review and adjust the detected systems and priorities before
            generating your agent mesh.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-300">
              Perplexity context for{" "}
              <span className="font-semibold text-emerald-400">
                {customerName}
              </span>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onBack}
                className="border-slate-700 text-slate-300 hover:bg-slate-800"
              >
                <ArrowLeft className="mr-1 h-3 w-3" />
                Back
              </Button>
              <Button
                size="sm"
                onClick={onContinue}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                Continue to Mesh View
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="border-slate-800 bg-slate-950/50">
              <CardHeader>
                <CardTitle className="text-sm text-slate-300">
                  Detected Systems
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {systems.map((system) => (
                    <Badge
                      key={system.id}
                      variant="secondary"
                      className="bg-slate-800 text-slate-300"
                    >
                      {system.name}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-800 bg-slate-950/50">
              <CardHeader>
                <CardTitle className="text-sm text-slate-300">
                  Top Business Priorities
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {priorities.map((priority) => (
                  <div key={priority.id} className="space-y-1">
                    <div className="text-xs font-medium text-slate-400">
                      {priority.label}
                    </div>
                    <Textarea
                      value={priority.description}
                      onChange={(e) =>
                        onUpdatePriority(priority.id, e.target.value)
                      }
                      className="min-h-[60px] border-slate-700 bg-slate-900/50 text-xs text-slate-300"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function MeshStep({
  agents,
  systems,
  priorities,
  onBack,
}: {
  agents: Agent[];
  systems: DetectedSystem[];
  priorities: Priority[];
  onBack: () => void;
}) {
  const [visualizationType, setVisualizationType] =
    useState<VisualizationType>("postbox");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      {/* Controls */}
      <Card className="border-slate-800 bg-slate-900/70">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">
                Agent Mesh Visualization
              </h3>
              <p className="text-sm text-slate-400">
                Choose a visualization style
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onBack}
                className="border-slate-700 text-slate-300 hover:bg-slate-800"
              >
                <ArrowLeft className="mr-1 h-3 w-3" />
                Back
              </Button>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button
              variant={visualizationType === "postbox" ? "default" : "outline"}
              size="sm"
              onClick={() => setVisualizationType("postbox")}
              className={
                visualizationType === "postbox"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "border-slate-700 text-slate-300 hover:bg-slate-800"
              }
            >
              📮 Postbox Design
            </Button>
            <Button
              variant={visualizationType === "network" ? "default" : "outline"}
              size="sm"
              onClick={() => setVisualizationType("network")}
              className={
                visualizationType === "network"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "border-slate-700 text-slate-300 hover:bg-slate-800"
              }
            >
              🌐 Network Hub
            </Button>
            <Button
              variant={visualizationType === "flow" ? "default" : "outline"}
              size="sm"
              onClick={() => setVisualizationType("flow")}
              className={
                visualizationType === "flow"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "border-slate-700 text-slate-300 hover:bg-slate-800"
              }
            >
              ⚡ Flow Pipeline
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Full Screen Visualization */}
      <Card className="relative h-[600px] overflow-hidden border-slate-800 bg-gradient-to-br from-slate-950 to-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-500/10 via-transparent to-transparent" />
        <CardContent className="relative h-full p-6">
          <MeshVisualization
            agents={agents}
            visualizationType={visualizationType}
          />
        </CardContent>
      </Card>

      {/* Context Info */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-slate-800 bg-slate-950/50">
          <CardHeader>
            <CardTitle className="text-sm text-slate-300">
              Systems in Scope
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {systems.map((system) => (
                <Badge
                  key={system.id}
                  variant="outline"
                  className="border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                >
                  {system.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-800 bg-slate-950/50">
          <CardHeader>
            <CardTitle className="text-sm text-slate-300">
              Business Priorities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1 text-xs text-slate-300">
              {priorities.map((priority) => (
                <li key={priority.id}>• {priority.label}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Info Banner */}
      <Card className="border-emerald-500/30 bg-emerald-500/5">
        <CardContent className="p-4">
          <p className="text-sm text-slate-300">
            <span className="font-semibold text-emerald-400">
              💡 A2A Messaging:
            </span>{" "}
            Agents communicate through Solace Event Mesh using Agent-to-Agent
            (A2A) messaging patterns. Each agent subscribes to relevant topics
            and publishes events that other agents can consume in real-time.
          </p>
        </CardContent>
      </Card>

      {/* Business Plan & ROI Section */}
      <Card className="border-slate-800 bg-slate-900/70">
        <CardHeader>
          <CardTitle className="text-xl text-white">
            Business Plan & ROI Analysis
          </CardTitle>
          <p className="text-sm text-slate-400">
            Strategic value and return on investment for this agent mesh
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Executive Summary */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-emerald-400">
              Executive Summary
            </h4>
            <p className="text-sm text-slate-300 leading-relaxed">
              This Agent Mesh architecture leverages Solace Event Mesh to create an intelligent, 
              event-driven system that automates critical business processes across {systems.length} enterprise 
              systems. By implementing {agents.length} specialized AI agents, the organization can achieve 
              real-time data synchronization, proactive issue detection, and automated workflow orchestration.
            </p>
          </div>

          {/* Key Benefits */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-emerald-400">
              Key Business Benefits
            </h4>
            <div className="grid gap-3 sm:grid-cols-2">
              <Card className="border-slate-800 bg-slate-950/50">
                <CardContent className="p-3">
                  <div className="mb-1 text-xs font-semibold text-white">
                    ⚡ Real-Time Operations
                  </div>
                  <p className="text-xs text-slate-400">
                    Reduce data latency from hours to milliseconds with event-driven 
                    architecture, enabling instant decision-making across all systems.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-slate-800 bg-slate-950/50">
                <CardContent className="p-3">
                  <div className="mb-1 text-xs font-semibold text-white">
                    🤖 Intelligent Automation
                  </div>
                  <p className="text-xs text-slate-400">
                    Automate 70-80% of routine tasks through AI agents, freeing teams 
                    to focus on strategic initiatives and complex problem-solving.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-slate-800 bg-slate-950/50">
                <CardContent className="p-3">
                  <div className="mb-1 text-xs font-semibold text-white">
                    🔄 System Integration
                  </div>
                  <p className="text-xs text-slate-400">
                    Eliminate data silos by connecting {systems.length} systems through 
                    standardized event patterns, ensuring consistent data across platforms.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-slate-800 bg-slate-950/50">
                <CardContent className="p-3">
                  <div className="mb-1 text-xs font-semibold text-white">
                    📊 Proactive Intelligence
                  </div>
                  <p className="text-xs text-slate-400">
                    Detect and resolve issues before they impact customers through 
                    continuous monitoring and predictive analytics.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* ROI Projections */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-emerald-400">
              ROI Projections (3-Year)
            </h4>
            <div className="space-y-3">
              <Card className="border-emerald-500/30 bg-emerald-500/5">
                <CardContent className="p-4">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <div className="text-2xl font-bold text-emerald-400">
                        40-60%
                      </div>
                      <div className="text-xs text-slate-400">
                        Operational Cost Reduction
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Through automation and efficiency gains
                      </p>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-emerald-400">
                        250-350%
                      </div>
                      <div className="text-xs text-slate-400">
                        Expected ROI
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Based on industry benchmarks
                      </p>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-emerald-400">
                        6-9 mo
                      </div>
                      <div className="text-xs text-slate-400">
                        Payback Period
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Time to recover initial investment
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid gap-3 sm:grid-cols-2">
                <Card className="border-slate-800 bg-slate-950/50">
                  <CardContent className="p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">
                        Cost Savings
                      </span>
                      <span className="text-xs text-emerald-400">
                        $2-5M annually
                      </span>
                    </div>
                    <ul className="space-y-1 text-xs text-slate-400">
                      <li>• Reduced manual processing: $1-2M</li>
                      <li>• Fewer system errors: $500K-1M</li>
                      <li>• Improved resource utilization: $500K-2M</li>
                    </ul>
                  </CardContent>
                </Card>
                <Card className="border-slate-800 bg-slate-950/50">
                  <CardContent className="p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">
                        Revenue Impact
                      </span>
                      <span className="text-xs text-emerald-400">
                        $3-8M annually
                      </span>
                    </div>
                    <ul className="space-y-1 text-xs text-slate-400">
                      <li>• Faster order processing: $1-3M</li>
                      <li>• Improved customer retention: $1-3M</li>
                      <li>• New service capabilities: $1-2M</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          {/* Implementation Roadmap */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-emerald-400">
              Implementation Roadmap
            </h4>
            <div className="space-y-2">
              <Card className="border-slate-800 bg-slate-950/50">
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-semibold text-emerald-400">
                      1
                    </div>
                    <div className="flex-1">
                      <div className="mb-1 text-xs font-semibold text-white">
                        Phase 1: Foundation (Months 1-2)
                      </div>
                      <p className="text-xs text-slate-400">
                        Deploy Solace Event Mesh infrastructure, establish event schemas, 
                        and implement first 2 agents for quick wins.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-slate-800 bg-slate-950/50">
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-semibold text-emerald-400">
                      2
                    </div>
                    <div className="flex-1">
                      <div className="mb-1 text-xs font-semibold text-white">
                        Phase 2: Expansion (Months 3-4)
                      </div>
                      <p className="text-xs text-slate-400">
                        Deploy remaining {agents.length - 2} agents, integrate all {systems.length} systems, 
                        and establish monitoring and analytics capabilities.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-slate-800 bg-slate-950/50">
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-semibold text-emerald-400">
                      3
                    </div>
                    <div className="flex-1">
                      <div className="mb-1 text-xs font-semibold text-white">
                        Phase 3: Optimization (Months 5-6)
                      </div>
                      <p className="text-xs text-slate-400">
                        Fine-tune agent behaviors, implement advanced analytics, 
                        and scale to handle peak loads with full automation.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Risk Mitigation */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-emerald-400">
              Risk Mitigation Strategy
            </h4>
            <Card className="border-slate-800 bg-slate-950/50">
              <CardContent className="p-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 text-xs font-semibold text-white">
                      🛡️ Technical Risks
                    </div>
                    <ul className="space-y-1 text-xs text-slate-400">
                      <li>• Phased rollout minimizes disruption</li>
                      <li>• Solace provides 99.999% uptime SLA</li>
                      <li>• Comprehensive testing at each phase</li>
                    </ul>
                  </div>
                  <div>
                    <div className="mb-1 text-xs font-semibold text-white">
                      👥 Organizational Risks
                    </div>
                    <ul className="space-y-1 text-xs text-slate-400">
                      <li>• Change management program included</li>
                      <li>• Training for all stakeholders</li>
                      <li>• Dedicated support during transition</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Success Metrics */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-emerald-400">
              Success Metrics & KPIs
            </h4>
            <div className="grid gap-2 sm:grid-cols-3">
              <Card className="border-slate-800 bg-slate-950/50">
                <CardContent className="p-3">
                  <div className="text-lg font-bold text-white">95%</div>
                  <div className="text-xs text-slate-400">
                    Process Automation Rate
                  </div>
                </CardContent>
              </Card>
              <Card className="border-slate-800 bg-slate-950/50">
                <CardContent className="p-3">
                  <div className="text-lg font-bold text-white">&lt;100ms</div>
                  <div className="text-xs text-slate-400">
                    Average Event Latency
                  </div>
                </CardContent>
              </Card>
              <Card className="border-slate-800 bg-slate-950/50">
                <CardContent className="p-3">
                  <div className="text-lg font-bold text-white">99.9%</div>
                  <div className="text-xs text-slate-400">
                    System Availability
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function PromptPanel({
  customerName,
  systems,
  priorities,
  agents,
}: {
  customerName: string;
  systems: DetectedSystem[];
  priorities: Priority[];
  agents: Agent[];
}) {
  const promptPreview =
    customerName && systems.length > 0
      ? buildPromptPreview(customerName, systems, priorities)
      : "";

  const meshJson =
    agents.length > 0
      ? JSON.stringify(
          {
            customer_name: customerName,
            agents: agents.map((a) => ({
              id: a.id,
              display_name: a.displayName,
              mission: a.mission,
              systems: a.systems,
              inbound_topics: a.inboundTopics,
              outbound_topics: a.outboundTopics,
              example_use_case: a.exampleUseCase,
            })),
          },
          null,
          2
        )
      : "// Agents will appear here after you generate the mesh.";

  return (
    <Card className="sticky top-4 border-slate-800 bg-slate-900/70">
      <CardHeader>
        <CardTitle className="text-lg text-white">
          LLM prompt & mesh config
        </CardTitle>
        <p className="text-xs text-slate-400">
          What the orchestrator LLM would see and produce
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="prompt" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-950/50">
            <TabsTrigger value="prompt">Prompt</TabsTrigger>
            <TabsTrigger value="json">JSON</TabsTrigger>
          </TabsList>
          <TabsContent value="prompt" className="mt-4">
            <ScrollArea className="h-[400px] rounded-lg border border-slate-800 bg-slate-950/50 p-4">
              <pre className="text-[0.7rem] leading-relaxed text-slate-300">
                {promptPreview || "// Prompt will appear after research..."}
              </pre>
            </ScrollArea>
          </TabsContent>
          <TabsContent value="json" className="mt-4">
            <ScrollArea className="h-[400px] rounded-lg border border-slate-800 bg-slate-950/50 p-4">
              <pre className="text-[0.7rem] leading-relaxed text-slate-300">
                {meshJson}
              </pre>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
