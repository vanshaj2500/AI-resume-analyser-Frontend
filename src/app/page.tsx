"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  Sparkles,
  ChevronDown,
  X,
  AlertCircle,
  Loader2,
  Brain,
} from "lucide-react";
import { ResumeAnalysis } from "@/components/ResumeAnalysis";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type AnalysisResult = Record<string, unknown>;

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [showJobDesc, setShowJobDesc] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<"upload" | "text">("upload");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && (dropped.type === "application/pdf" || dropped.type === "text/plain")) {
      setFile(dropped);
      setError(null);
    } else {
      setError("Please upload a PDF or text file.");
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file && !resumeText.trim()) {
      setError("Please upload a resume or paste your resume text.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setAnalysis(null);

    try {
      const formData = new FormData();
      if (file) {
        formData.append("file", file);
      } else {
        formData.append("resume_text", resumeText);
      }
      if (jobDescription.trim()) {
        formData.append("job_description", jobDescription);
      }

      const res = await fetch("https://ai-resume-analyser-backend-ju4r.onrender.com/analyze", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Analysis failed");
      }

      const data = await res.json();
      if (data.status === "error") {
        throw new Error(data.message);
      }

      setAnalysis(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Is the backend running?");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResumeText("");
    setJobDescription("");
    setAnalysis(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <header className="border-b border-white/8 bg-black/60 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-zinc-800 border border-white/10 flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg leading-none tracking-tight">ResumeAI</h1>
              <p className="text-zinc-500 text-xs mt-0.5">Powered by Claude</p>
            </div>
          </div>
          {analysis && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="border-white/10 text-zinc-400 hover:text-white hover:bg-white/8 hover:border-white/20 bg-transparent"
            >
              <X className="w-3.5 h-3.5 mr-1.5" />
              New Analysis
            </Button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {!analysis ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              {/* Hero */}
              <div className="text-center mb-12">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-900 border border-white/10 text-zinc-400 text-sm font-medium mb-6"
                >
                  <Sparkles className="w-3.5 h-3.5 text-zinc-300" />
                  AI-Powered Resume Analysis
                </motion.div>
                <h2 className="text-4xl font-bold text-white mb-4 leading-tight tracking-tight">
                  Get your resume<br />
                  <span className="text-zinc-400">AI-analyzed instantly</span>
                </h2>
                <p className="text-zinc-500 text-lg">
                  Upload your resume and receive comprehensive feedback on strengths,
                  weaknesses, ATS compatibility, and actionable improvements.
                </p>
              </div>

              {/* Input Mode Toggle */}
              <div className="flex gap-1 p-1 bg-zinc-900 border border-white/8 rounded-xl mb-6">
                {(["upload", "text"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setInputMode(mode)}
                    className={cn(
                      "flex-1 py-2.5 text-sm font-medium rounded-lg transition-all",
                      inputMode === mode
                        ? "bg-zinc-700 text-white shadow-sm"
                        : "text-zinc-500 hover:text-zinc-300"
                    )}
                  >
                    {mode === "upload" ? "Upload File" : "Paste Text"}
                  </button>
                ))}
              </div>

              {/* Upload Area */}
              {inputMode === "upload" ? (
                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300",
                    isDragging
                      ? "border-zinc-500 bg-zinc-800/40"
                      : file
                        ? "border-zinc-600 bg-zinc-900/60"
                        : "border-zinc-800 bg-zinc-900/30 hover:border-zinc-600 hover:bg-zinc-900/60"
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  {file ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-zinc-800 border border-white/10 flex items-center justify-center">
                        <FileText className="w-7 h-7 text-zinc-300" />
                      </div>
                      <div>
                        <p className="text-white font-semibold">{file.name}</p>
                        <p className="text-zinc-500 text-sm mt-1">
                          {(file.size / 1024).toFixed(1)} KB · Click to change
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-white/8 flex items-center justify-center">
                        <Upload className="w-7 h-7 text-zinc-500" />
                      </div>
                      <div>
                        <p className="text-zinc-200 font-medium">Drop your resume here</p>
                        <p className="text-zinc-500 text-sm mt-1">
                          or click to browse · PDF or TXT
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your resume content here..."
                  className="min-h-[220px] bg-zinc-900 border-white/8 text-white placeholder:text-zinc-600 resize-none rounded-2xl focus:border-zinc-500 focus:ring-0"
                />
              )}

              {/* Job Description Accordion */}
              <div className="mt-4">
                <button
                  onClick={() => setShowJobDesc(!showJobDesc)}
                  className={cn(
                    "flex items-center gap-2 text-sm w-full py-2.5 px-3.5 rounded-xl border transition-all",
                    showJobDesc
                      ? "text-zinc-200 border-white/15 bg-zinc-800"
                      : "text-zinc-500 hover:text-zinc-300 border-white/8 hover:border-white/12 bg-zinc-900/50 hover:bg-zinc-900"
                  )}
                >
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 transition-transform",
                      showJobDesc && "rotate-180"
                    )}
                  />
                  <span>Add job description</span>
                  <span className="text-zinc-600 text-xs ml-1">— unlocks skill match analysis</span>
                  <span className="ml-auto text-xs text-zinc-400 font-semibold">Recommended</span>
                </button>
                <AnimatePresence>
                  {showJobDesc && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <Textarea
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        placeholder="Paste the job description here for a targeted match analysis..."
                        className="min-h-[140px] bg-zinc-900 border-white/8 text-white placeholder:text-zinc-600 resize-none rounded-xl focus:border-zinc-500 focus:ring-0 mt-2"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Error */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 flex items-start gap-3 px-4 py-3 rounded-xl bg-zinc-900 border border-red-500/30 text-red-400 text-sm"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  {error}
                </motion.div>
              )}

              {/* Analyze Button */}
              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing || (!file && !resumeText.trim())}
                className="w-full mt-6 h-12 text-base font-semibold bg-white hover:bg-zinc-100 text-black border-0 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing with Claude AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Analyze Resume
                  </>
                )}
              </Button>

              {/* Features */}
              <div className="grid grid-cols-3 gap-3 mt-8">
                {[
                  { icon: "🎯", label: "ATS Score", desc: "Applicant tracking check" },
                  { icon: "💡", label: "AI Insights", desc: "Powered by Claude Opus" },
                  { icon: "⚡", label: "Instant Results", desc: "Analysis in seconds" },
                ].map((f) => (
                  <div
                    key={f.label}
                    className="p-4 rounded-xl bg-zinc-900 border border-white/6 text-center"
                  >
                    <div className="text-2xl mb-2">{f.icon}</div>
                    <p className="text-zinc-200 text-sm font-medium">{f.label}</p>
                    <p className="text-zinc-600 text-xs mt-0.5">{f.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <ResumeAnalysis data={analysis} onReset={handleReset} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
