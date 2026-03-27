"use client";

import { motion } from "framer-motion";
import {
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Target,
  Zap,
  BookOpen,
  Code2,
  BarChart3,
  ArrowUpRight,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SkillMatch } from "@/components/SkillMatch";

interface ResumeAnalysisProps {
  data: Record<string, unknown>;
  onReset: () => void;
}

function ScoreRing({ score, size = 120, strokeWidth = 8 }: { score: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? "#d4d4d4" : score >= 60 ? "#a1a1aa" : "#71717a";

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-3xl font-bold text-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {score}
        </motion.span>
        <span className="text-xs text-zinc-500">/100</span>
      </div>
    </div>
  );
}

function ScoreBar({ score, label }: { score: number; label: string }) {
  const color = score >= 80 ? "bg-zinc-300" : score >= 60 ? "bg-zinc-400" : "bg-zinc-600";
  return (
    <div>
      <div className="flex justify-between mb-1.5">
        <span className="text-sm text-zinc-400">{label}</span>
        <span className="text-sm font-semibold text-zinc-200">{score}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <motion.div
          className={cn("h-full rounded-full", color)}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
        />
      </div>
    </div>
  );
}

function Badge({ text, variant = "default" }: { text: string; variant?: "default" | "success" | "warning" | "danger" }) {
  const styles = {
    default: "bg-zinc-800 text-zinc-300 border-white/8",
    success: "bg-zinc-800 text-zinc-200 border-white/10",
    warning: "bg-zinc-800 text-zinc-400 border-white/8",
    danger:  "bg-zinc-900 text-zinc-500 border-white/6",
  };
  return (
    <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium border", styles[variant])}>
      {text}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    High:   "bg-white/10 text-white border-white/15",
    Medium: "bg-zinc-800 text-zinc-300 border-white/8",
    Low:    "bg-zinc-900 text-zinc-500 border-white/6",
  };
  return (
    <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0", styles[priority] ?? styles.Low)}>
      {priority}
    </span>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-white/6 bg-zinc-900/60 backdrop-blur-sm p-6", className)}>
      {children}
    </div>
  );
}

function SectionHeader({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-5">
      <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-white/8 flex items-center justify-center">
        <Icon className="w-4 h-4 text-zinc-300" />
      </div>
      <h3 className="text-white font-semibold text-base tracking-tight">{title}</h3>
    </div>
  );
}

export function ResumeAnalysis({ data, onReset }: ResumeAnalysisProps) {
  const overall = (data.overall_score as number) ?? 0;
  const sections = (data.sections as Record<string, Record<string, unknown>>) ?? {};
  const strengths = (data.strengths as Array<{ title: string; description: string }>) ?? [];
  const weaknesses = (data.weaknesses as Array<{ title: string; description: string }>) ?? [];
  const improvements = (data.improvements as Array<{ priority: string; area: string; suggestion: string }>) ?? [];
  const ats = (data.ats_analysis as Record<string, unknown>) ?? {};
  const keywords = (data.keywords as Record<string, string[]>) ?? {};
  const targetRoles = (data.target_roles as string[]) ?? [];
  const candidateLevel = data.candidate_level as string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const skillMatch = data.skill_match as any ?? null;

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.07 } },
  };
  const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5">
      {/* Top Overview */}
      <motion.div variants={item}>
        <Card className="bg-zinc-900 border-white/8">
          <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
            <div className="flex items-center gap-6">
              <ScoreRing score={overall} size={120} strokeWidth={8} />
              <div>
                <p className="text-zinc-500 text-sm mb-1">Overall Score</p>
                <p className="text-4xl font-bold text-white tracking-tight">
                  {overall}<span className="text-xl text-zinc-600">/100</span>
                </p>
                {candidateLevel && (
                  <Badge text={candidateLevel} variant="default" />
                )}
              </div>
            </div>
            <div className="flex-1">
              <p className="text-zinc-400 leading-relaxed text-sm">{data.summary as string}</p>
              {targetRoles.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="text-xs text-zinc-600 self-center">Best fit for:</span>
                  {targetRoles.map((role) => (
                    <Badge key={role} text={role} variant="default" />
                  ))}
                </div>
              )}
            </div>
            <Button
              onClick={onReset}
              variant="outline"
              size="sm"
              className="shrink-0 border-white/10 text-zinc-400 hover:text-white hover:bg-white/8 bg-transparent self-start"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              New
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Job Description Skill Match */}
      {skillMatch && (
        <motion.div variants={item}>
          <Card className="border-white/8">
            <SectionHeader icon={Target} title="Job Description Skill Match" />
            <SkillMatch data={skillMatch} />
          </Card>
        </motion.div>
      )}

      {/* Section Scores */}
      <motion.div variants={item}>
        <Card>
          <SectionHeader icon={BarChart3} title="Section Scores" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {sections.contact_info && (
              <ScoreBar score={sections.contact_info.score as number} label="Contact Information" />
            )}
            {sections.summary_section && (
              <ScoreBar score={sections.summary_section.score as number} label="Professional Summary" />
            )}
            {sections.experience && (
              <ScoreBar score={sections.experience.score as number} label="Work Experience" />
            )}
            {sections.education && (
              <ScoreBar score={sections.education.score as number} label="Education" />
            )}
            {sections.skills && (
              <ScoreBar score={sections.skills.score as number} label="Skills" />
            )}
            {ats.score !== undefined && (
              <ScoreBar score={ats.score as number} label="ATS Compatibility" />
            )}
            {skillMatch?.match_score !== undefined && (
              <ScoreBar score={skillMatch.match_score as number} label="JD Skill Match" />
            )}
          </div>
        </Card>
      </motion.div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <motion.div variants={item}>
          <Card className="h-full">
            <SectionHeader icon={CheckCircle} title="Strengths" />
            <div className="space-y-4">
              {strengths.map((s, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-zinc-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle className="w-3 h-3 text-zinc-300" />
                  </div>
                  <div>
                    <p className="text-zinc-200 font-medium text-sm">{s.title}</p>
                    <p className="text-zinc-500 text-sm mt-0.5 leading-relaxed">{s.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card className="h-full">
            <SectionHeader icon={AlertTriangle} title="Areas to Improve" />
            <div className="space-y-4">
              {weaknesses.map((w, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-zinc-800 border border-white/8 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <AlertTriangle className="w-3 h-3 text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-zinc-200 font-medium text-sm">{w.title}</p>
                    <p className="text-zinc-500 text-sm mt-0.5 leading-relaxed">{w.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Actionable Improvements */}
      {improvements.length > 0 && (
        <motion.div variants={item}>
          <Card>
            <SectionHeader icon={TrendingUp} title="Recommended Improvements" />
            <div className="space-y-2.5">
              {improvements.map((imp, i) => (
                <div
                  key={i}
                  className="flex gap-4 p-4 rounded-xl bg-zinc-800/50 border border-white/5"
                >
                  <PriorityBadge priority={imp.priority} />
                  <div className="flex-1 min-w-0">
                    <p className="text-zinc-300 font-medium text-sm">{imp.area}</p>
                    <p className="text-zinc-500 text-sm mt-1 leading-relaxed">{imp.suggestion}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-700 flex-shrink-0 self-start mt-0.5" />
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Skills Breakdown */}
      {sections.skills && (
        <motion.div variants={item}>
          <Card>
            <SectionHeader icon={Code2} title="Skills Analysis" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(sections.skills.technical_skills as string[])?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-3">Technical</p>
                  <div className="flex flex-wrap gap-2">
                    {(sections.skills.technical_skills as string[]).map((s) => (
                      <Badge key={s} text={s} variant="default" />
                    ))}
                  </div>
                </div>
              )}
              {(sections.skills.soft_skills as string[])?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-3">Soft Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {(sections.skills.soft_skills as string[]).map((s) => (
                      <Badge key={s} text={s} variant="success" />
                    ))}
                  </div>
                </div>
              )}
              {(sections.skills.missing_key_skills as string[])?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-3">Missing</p>
                  <div className="flex flex-wrap gap-2">
                    {(sections.skills.missing_key_skills as string[]).map((s) => (
                      <Badge key={s} text={s} variant="danger" />
                    ))}
                  </div>
                </div>
              )}
            </div>
            {sections.skills.feedback && (
              <p className="text-zinc-500 text-sm mt-4 pt-4 border-t border-white/5">{sections.skills.feedback as string}</p>
            )}
          </Card>
        </motion.div>
      )}

      {/* ATS Analysis */}
      {ats.issues && (
        <motion.div variants={item}>
          <Card>
            <SectionHeader icon={Target} title="ATS Compatibility" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-3">Issues Found</p>
                <ul className="space-y-2">
                  {(ats.issues as string[]).map((issue, i) => (
                    <li key={i} className="flex gap-2 text-sm text-zinc-400">
                      <span className="text-zinc-600 mt-0.5">✗</span>
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-3">Recommendations</p>
                <ul className="space-y-2">
                  {(ats.recommendations as string[]).map((rec, i) => (
                    <li key={i} className="flex gap-2 text-sm text-zinc-400">
                      <span className="text-zinc-400 mt-0.5">✓</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Keywords */}
      {(keywords.present?.length > 0 || keywords.recommended?.length > 0) && (
        <motion.div variants={item}>
          <Card>
            <SectionHeader icon={Zap} title="Keyword Analysis" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {keywords.present?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-3">Present</p>
                  <div className="flex flex-wrap gap-2">
                    {keywords.present.map((k) => (
                      <Badge key={k} text={k} variant="success" />
                    ))}
                  </div>
                </div>
              )}
              {keywords.recommended?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-3">Recommended to Add</p>
                  <div className="flex flex-wrap gap-2">
                    {keywords.recommended.map((k) => (
                      <Badge key={k} text={k} variant="warning" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Section Feedback Details */}
      <motion.div variants={item}>
        <Card>
          <SectionHeader icon={BookOpen} title="Detailed Feedback" />
          <div className="space-y-5">
            {Object.entries(sections).map(([key, section]) => {
              if (!section?.feedback) return null;
              const labels: Record<string, string> = {
                contact_info: "Contact Information",
                summary_section: "Professional Summary",
                experience: "Work Experience",
                education: "Education",
                skills: "Skills Section",
              };
              const score = section.score as number;
              return (
                <div key={key} className="pb-5 border-b border-white/5 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-zinc-200 font-medium text-sm">{labels[key] ?? key}</p>
                    <span className="text-sm font-bold text-zinc-400">{score}/100</span>
                  </div>
                  <p className="text-zinc-500 text-sm leading-relaxed">{section.feedback as string}</p>
                  {key === "experience" && section.highlights && (
                    <ul className="mt-3 space-y-1">
                      {(section.highlights as string[]).map((h, i) => (
                        <li key={i} className="flex gap-2 text-sm text-zinc-400">
                          <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0 mt-0.5" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </motion.div>

      {/* CTA */}
      <motion.div variants={item} className="text-center py-4">
        <Button
          onClick={onReset}
          className="bg-white hover:bg-zinc-100 text-black border-0 px-8 py-3 rounded-xl text-sm font-semibold"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Analyze Another Resume
        </Button>
      </motion.div>
    </motion.div>
  );
}
