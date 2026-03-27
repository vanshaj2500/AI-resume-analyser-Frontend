"use client";

import { motion } from "framer-motion";
import { CheckCircle2, XCircle, MinusCircle, Briefcase, TrendingUp, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface RequiredSkill {
  skill: string;
  category: string;
  importance: string;
  status: "Matched" | "Partial" | "Missing";
  evidence: string;
  gap_advice: string;
}

interface SkillMatchData {
  match_score: number;
  job_title: string;
  summary: string;
  required_skills: RequiredSkill[];
  matched_count: number;
  partial_count: number;
  missing_count: number;
  top_gaps: string[];
  strengths_for_role: string[];
  hiring_likelihood: string;
  hiring_rationale: string;
}

interface SkillMatchProps {
  data: SkillMatchData;
}

function MatchRing({ score }: { score: number }) {
  const size = 96;
  const strokeWidth = 6;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 75 ? "#d4d4d4" : score >= 50 ? "#a1a1aa" : "#71717a";

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={strokeWidth} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color}
          strokeWidth={strokeWidth} strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: "easeOut", delay: 0.2 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold text-white">{score}</span>
        <span className="text-[10px] text-zinc-500">match</span>
      </div>
    </div>
  );
}

const statusConfig = {
  Matched: {
    icon: CheckCircle2,
    color: "text-zinc-200",
    bg: "bg-zinc-800/80 border-white/10",
    label: "Matched",
  },
  Partial: {
    icon: MinusCircle,
    color: "text-zinc-400",
    bg: "bg-zinc-800/50 border-white/6",
    label: "Partial",
  },
  Missing: {
    icon: XCircle,
    color: "text-zinc-600",
    bg: "bg-zinc-900 border-white/4",
    label: "Missing",
  },
};

const likelihoodConfig: Record<string, { label: string; color: string; bg: string }> = {
  "Very High": { label: "Very High",  color: "text-zinc-100", bg: "bg-zinc-700 border-white/15" },
  High:        { label: "High",       color: "text-zinc-200", bg: "bg-zinc-800 border-white/10" },
  Medium:      { label: "Medium",     color: "text-zinc-400", bg: "bg-zinc-800 border-white/8"  },
  Low:         { label: "Low",        color: "text-zinc-500", bg: "bg-zinc-900 border-white/6"  },
};

const categoryColors: Record<string, string> = {
  Technical:     "bg-zinc-700 text-zinc-300 border-white/8",
  Soft:          "bg-zinc-800 text-zinc-400 border-white/6",
  Domain:        "bg-zinc-800 text-zinc-400 border-white/6",
  Tool:          "bg-zinc-700 text-zinc-300 border-white/8",
  Certification: "bg-zinc-900 text-zinc-500 border-white/5",
};

export function SkillMatch({ data }: SkillMatchProps) {
  const { required_skills = [] } = data;
  const mustHave = required_skills.filter((s) => s.importance === "Must-have");
  const niceToHave = required_skills.filter((s) => s.importance === "Nice-to-have");
  const lh = likelihoodConfig[data.hiring_likelihood] ?? likelihoodConfig["Medium"];

  const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div variants={item}>
        <div className="rounded-xl border border-white/8 bg-zinc-800/40 p-5">
          <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
            <MatchRing score={data.match_score} />

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Briefcase className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-zinc-300 font-semibold text-sm">{data.job_title}</span>
              </div>
              <p className="text-zinc-500 text-sm leading-relaxed">{data.summary}</p>

              {/* Stat pills */}
              <div className="flex flex-wrap gap-2 mt-4">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-700 border border-white/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-200" />
                  <span className="text-zinc-200 text-xs font-medium">{data.matched_count} Matched</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800 border border-white/8">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                  <span className="text-zinc-400 text-xs font-medium">{data.partial_count} Partial</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-white/6">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                  <span className="text-zinc-500 text-xs font-medium">{data.missing_count} Missing</span>
                </div>
              </div>
            </div>

            {/* Hiring likelihood */}
            <div className={cn("shrink-0 px-4 py-3 rounded-xl border text-center", lh.bg)}>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-600 mb-1">Interview Likelihood</p>
              <p className={cn("text-base font-bold", lh.color)}>{lh.label}</p>
            </div>
          </div>

          {data.hiring_rationale && (
            <div className="mt-4 pt-4 border-t border-white/5 flex gap-2.5">
              <AlertCircle className="w-4 h-4 text-zinc-600 flex-shrink-0 mt-0.5" />
              <p className="text-zinc-500 text-sm leading-relaxed">{data.hiring_rationale}</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Visual match bar */}
      <motion.div variants={item}>
        <div className="rounded-xl border border-white/5 bg-zinc-900/60 p-4">
          <div className="flex justify-between text-xs text-zinc-600 mb-2">
            <span>Skills match breakdown</span>
            <span>{required_skills.length} skills from JD</span>
          </div>
          <div className="h-2.5 rounded-full overflow-hidden flex gap-px">
            {required_skills.map((s, i) => (
              <motion.div
                key={i}
                className={cn(
                  "h-full flex-1",
                  s.status === "Matched" ? "bg-zinc-300" :
                  s.status === "Partial" ? "bg-zinc-500" : "bg-zinc-700"
                )}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: 0.04 * i, duration: 0.25 }}
              />
            ))}
          </div>
          <div className="flex gap-4 mt-2 text-[11px] text-zinc-600">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-zinc-300 inline-block" /> Matched</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-zinc-500 inline-block" /> Partial</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-zinc-700 inline-block" /> Missing</span>
          </div>
        </div>
      </motion.div>

      {/* Must-have skills */}
      {mustHave.length > 0 && (
        <motion.div variants={item}>
          <p className="text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-3 px-1">
            Must-Have Skills ({mustHave.length})
          </p>
          <div className="space-y-2">
            {mustHave.map((skill, i) => (
              <SkillRow key={i} skill={skill} />
            ))}
          </div>
        </motion.div>
      )}

      {/* Nice-to-have skills */}
      {niceToHave.length > 0 && (
        <motion.div variants={item}>
          <p className="text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-3 px-1">
            Nice-to-Have Skills ({niceToHave.length})
          </p>
          <div className="space-y-2">
            {niceToHave.map((skill, i) => (
              <SkillRow key={i} skill={skill} />
            ))}
          </div>
        </motion.div>
      )}

      {/* Gaps + Strengths */}
      {(data.top_gaps?.length > 0 || data.strengths_for_role?.length > 0) && (
        <motion.div variants={item}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.top_gaps?.length > 0 && (
              <div className="rounded-xl border border-white/6 bg-zinc-900 p-4">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Critical Gaps</p>
                <ul className="space-y-2">
                  {data.top_gaps.map((gap, i) => (
                    <li key={i} className="flex gap-2 text-sm text-zinc-400">
                      <XCircle className="w-3.5 h-3.5 text-zinc-600 flex-shrink-0 mt-0.5" />
                      {gap}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {data.strengths_for_role?.length > 0 && (
              <div className="rounded-xl border border-white/8 bg-zinc-800/50 p-4">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Strengths for This Role</p>
                <ul className="space-y-2">
                  {data.strengths_for_role.map((str, i) => (
                    <li key={i} className="flex gap-2 text-sm text-zinc-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0 mt-0.5" />
                      {str}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function SkillRow({ skill }: { skill: RequiredSkill }) {
  const cfg = statusConfig[skill.status] ?? statusConfig.Missing;
  const Icon = cfg.icon;
  const catColor = categoryColors[skill.category] ?? categoryColors.Technical;
  const [expanded, setExpanded] = React.useState(false);
  const hasDetail = skill.evidence || skill.gap_advice;

  return (
    <div
      className={cn(
        "rounded-xl border p-3.5 transition-colors",
        cfg.bg,
        hasDetail && "cursor-pointer hover:border-white/12"
      )}
      onClick={() => hasDetail && setExpanded(!expanded)}
    >
      <div className="flex items-center gap-3">
        <Icon className={cn("w-4 h-4 flex-shrink-0", cfg.color)} />
        <span className="text-zinc-200 text-sm font-medium flex-1">{skill.skill}</span>
        <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-medium border", catColor)}>
          {skill.category}
        </span>
        {hasDetail && (
          <TrendingUp className={cn("w-3.5 h-3.5 transition-transform text-zinc-700", expanded && "rotate-180")} />
        )}
      </div>

      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-3 pt-3 border-t border-white/6 space-y-2"
        >
          {skill.evidence && (
            <div className="flex gap-2">
              <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wide w-16 flex-shrink-0 mt-0.5">Evidence</span>
              <p className="text-zinc-400 text-xs leading-relaxed italic">"{skill.evidence}"</p>
            </div>
          )}
          {skill.gap_advice && (
            <div className="flex gap-2">
              <span className="text-zinc-500 text-xs font-semibold uppercase tracking-wide w-16 flex-shrink-0 mt-0.5">Advice</span>
              <p className="text-zinc-500 text-xs leading-relaxed">{skill.gap_advice}</p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

import React from "react";
