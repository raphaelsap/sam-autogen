"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Network, Bot, Mail, ArrowRight, Zap, Radio } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Agent } from "@/lib/types";

type VisualizationType = "postbox" | "network" | "flow";

interface MeshVisualizationProps {
  agents: Agent[];
  visualizationType: VisualizationType;
}

export function MeshVisualization({
  agents,
  visualizationType,
}: MeshVisualizationProps) {
  switch (visualizationType) {
    case "postbox":
      return <PostboxVisualization agents={agents} />;
    case "network":
      return <NetworkVisualization agents={agents} />;
    case "flow":
      return <FlowVisualization agents={agents} />;
    default:
      return <PostboxVisualization agents={agents} />;
  }
}

// Design 1: Postbox/Mailbox Design - Agents exchange messages like postal letters
function PostboxVisualization({ agents }: { agents: Agent[] }) {
  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Central Solace Event Mesh - Post Office */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <div className="relative">
          <div className="flex h-32 w-32 flex-col items-center justify-center rounded-2xl border-2 border-emerald-500 bg-gradient-to-br from-slate-900 to-slate-950 shadow-[0_0_40px_rgba(16,185,129,0.4)]">
            <Mail className="mb-2 h-8 w-8 text-emerald-400" />
            <div className="text-[0.65rem] uppercase tracking-wider text-slate-400">
              Solace
            </div>
            <div className="text-xs font-semibold text-white">Event Mesh</div>
            <div className="mt-1 text-[0.6rem] text-slate-500">
              Message Broker
            </div>
          </div>
          {/* Animated envelopes circling */}
          <AnimatedEnvelopes />
        </div>
      </motion.div>

      {/* Agent Postboxes */}
      {agents.map((agent, index) => {
        const angle = (index / agents.length) * 2 * Math.PI - Math.PI / 2;
        const radius = 38;
        const x = 50 + radius * Math.cos(angle);
        const y = 50 + radius * Math.sin(angle);

        return (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
            className="absolute"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <PostboxAgent agent={agent} />
          </motion.div>
        );
      })}
    </div>
  );
}

function PostboxAgent({ agent }: { agent: Agent }) {
  return (
    <Card className="w-[200px] border-slate-700 bg-slate-900/95 backdrop-blur-sm">
      <CardHeader className="p-3 pb-2">
        <div className="mb-2 flex items-start gap-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30">
            <Mail className="h-5 w-5 text-emerald-400" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold leading-tight text-white">
              {agent.displayName}
            </div>
            <div className="mt-0.5 text-[0.65rem] text-slate-400">
              Postbox #{agent.id.split("-")[0]}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-3 pt-0">
        <div className="space-y-2">
          <div className="rounded-md bg-slate-950/50 p-2">
            <div className="mb-1 flex items-center gap-1 text-[0.6rem] font-medium uppercase tracking-wider text-emerald-400">
              <ArrowRight className="h-3 w-3" />
              Incoming Mail
            </div>
            <div className="space-y-0.5">
              {agent.inboundTopics.slice(0, 2).map((topic, i) => (
                <div
                  key={i}
                  className="flex items-center gap-1 text-[0.65rem] text-slate-400"
                >
                  <div className="h-1 w-1 rounded-full bg-emerald-500" />
                  <span className="truncate" title={topic}>
                    {topic}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-md bg-slate-950/50 p-2">
            <div className="mb-1 flex items-center gap-1 text-[0.6rem] font-medium uppercase tracking-wider text-blue-400">
              <ArrowRight className="h-3 w-3 rotate-180" />
              Outgoing Mail
            </div>
            <div className="space-y-0.5">
              {agent.outboundTopics.slice(0, 2).map((topic, i) => (
                <div
                  key={i}
                  className="flex items-center gap-1 text-[0.65rem] text-slate-400"
                >
                  <div className="h-1 w-1 rounded-full bg-blue-500" />
                  <span className="truncate" title={topic}>
                    {topic}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AnimatedEnvelopes() {
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute left-1/2 top-1/2"
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear",
            delay: i * 2,
          }}
        >
          <motion.div
            className="absolute"
            style={{
              left: `${40 * Math.cos((i * Math.PI) / 2)}px`,
              top: `${40 * Math.sin((i * Math.PI) / 2)}px`,
            }}
          >
            <Mail className="h-4 w-4 text-emerald-500/40" />
          </motion.div>
        </motion.div>
      ))}
    </>
  );
}

// Design 2: Network/Hub Design - Traditional network topology
function NetworkVisualization({ agents }: { agents: Agent[] }) {
  return (
    <div className="relative h-full w-full">
      {/* Connection lines */}
      <svg className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgb(16, 185, 129)" stopOpacity="0.2" />
            <stop
              offset="100%"
              stopColor="rgb(16, 185, 129)"
              stopOpacity="0.6"
            />
          </linearGradient>
        </defs>
        {agents.map((_, index) => {
          const angle = (index / agents.length) * 2 * Math.PI - Math.PI / 2;
          const radius = 35;
          const x = 50 + radius * Math.cos(angle);
          const y = 50 + radius * Math.sin(angle);

          return (
            <motion.line
              key={index}
              x1="50%"
              y1="50%"
              x2={`${x}%`}
              y2={`${y}%`}
              stroke="url(#lineGradient)"
              strokeWidth="2"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
            />
          );
        })}
      </svg>

      {/* Central Hub */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 border-emerald-500 bg-gradient-to-br from-slate-900 via-emerald-950/20 to-slate-950 shadow-[0_0_50px_rgba(16,185,129,0.5)]">
          <Network className="mb-1 h-7 w-7 text-emerald-400" />
          <div className="text-[0.6rem] uppercase tracking-wider text-slate-400">
            Solace
          </div>
          <div className="text-xs font-semibold text-white">Event Mesh</div>
          <div className="mt-1 flex items-center gap-1">
            <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            <span className="text-[0.55rem] text-emerald-400">A2A Active</span>
          </div>
        </div>
      </motion.div>

      {/* Agent Nodes */}
      {agents.map((agent, index) => {
        const angle = (index / agents.length) * 2 * Math.PI - Math.PI / 2;
        const radius = 35;
        const x = 50 + radius * Math.cos(angle);
        const y = 50 + radius * Math.sin(angle);

        return (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
            className="absolute"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <NetworkAgent agent={agent} />
          </motion.div>
        );
      })}
    </div>
  );
}

function NetworkAgent({ agent }: { agent: Agent }) {
  return (
    <Card className="w-[190px] border-emerald-500/30 bg-slate-900/95 backdrop-blur-sm">
      <CardHeader className="p-3 pb-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold leading-tight text-white">
              {agent.displayName}
            </div>
            <div className="mt-0.5 flex items-center gap-1">
              <Radio className="h-2.5 w-2.5 text-emerald-400" />
              <span className="text-[0.6rem] text-emerald-400">Connected</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-3 pt-0">
        <div className="flex flex-wrap gap-1">
          {agent.systems.slice(0, 3).map((system, i) => (
            <Badge
              key={i}
              variant="secondary"
              className="bg-emerald-500/10 text-[0.6rem] text-emerald-400 border border-emerald-500/30"
            >
              {system}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Design 3: Flow/Pipeline Design - Message flow visualization
function FlowVisualization({ agents }: { agents: Agent[] }) {
  return (
    <div className="relative h-full w-full p-8">
      {/* Vertical flow layout */}
      <div className="flex h-full flex-col justify-between">
        {/* Top row - Input agents */}
        <div className="flex justify-around">
          {agents.slice(0, 2).map((agent, index) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <FlowAgent agent={agent} position="top" />
            </motion.div>
          ))}
        </div>

        {/* Middle - Solace Event Mesh */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex justify-center"
        >
          <div className="relative">
            <div className="flex h-24 w-[400px] items-center justify-center gap-4 rounded-2xl border-2 border-emerald-500 bg-gradient-to-r from-slate-900 via-emerald-950/20 to-slate-900 px-6 shadow-[0_0_40px_rgba(16,185,129,0.4)]">
              <Zap className="h-8 w-8 text-emerald-400" />
              <div className="text-center">
                <div className="text-sm font-semibold text-white">
                  Solace Event Mesh
                </div>
                <div className="text-xs text-slate-400">
                  Agent-to-Agent (A2A) Messaging
                </div>
              </div>
              <Network className="h-8 w-8 text-emerald-400" />
            </div>
            {/* Animated data packets */}
            <AnimatedDataPackets />
          </div>
        </motion.div>

        {/* Bottom row - Output agents */}
        <div className="flex justify-around">
          {agents.slice(2, 5).map((agent, index) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
            >
              <FlowAgent agent={agent} position="bottom" />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FlowAgent({
  agent,
  position,
}: {
  agent: Agent;
  position: "top" | "bottom";
}) {
  return (
    <Card className="w-[180px] border-slate-700 bg-slate-900/95 backdrop-blur-sm">
      <CardHeader className="p-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-500/30">
            <Bot className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold leading-tight text-white">
              {agent.displayName}
            </div>
          </div>
        </div>
        <div className="mt-2 text-[0.65rem] text-slate-400 line-clamp-2">
          {agent.mission}
        </div>
      </CardHeader>
    </Card>
  );
}

function AnimatedDataPackets() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute left-0 top-1/2 h-2 w-2 rounded-full bg-emerald-500"
          animate={{
            x: [0, 400],
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.7,
            ease: "linear",
          }}
        />
      ))}
    </>
  );
}
