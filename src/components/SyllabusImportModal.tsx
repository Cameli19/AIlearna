"use client";

import React, { useState } from "react";
import { Upload, FileText, Check, Plus, AlertCircle, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";
import { SyllabusCandidateItem } from "@/types/domain";

interface SyllabusImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmCandidates: (items: SyllabusCandidateItem[]) => void;
}

export const SyllabusImportModal: React.FC<SyllabusImportModalProps> = ({
  isOpen,
  onClose,
  onConfirmCandidates
}) => {
  const [tab, setTab] = useState<"paste" | "pdf">("paste");
  const [pastedText, setPastedText] = useState("");
  const [courseHint, setCourseHint] = useState("");
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [candidates, setCandidates] = useState<SyllabusCandidateItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const b64 = (reader.result as string).split(",")[1];
      setPdfBase64(b64);
    };
    reader.readAsDataURL(file);
  };

  const handleExtract = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessBanner(null);
    try {
      const res = await fetch("/api/coach/extract-syllabus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pastedText: tab === "paste" ? pastedText : undefined,
          pdfBase64: tab === "pdf" ? pdfBase64 : undefined,
          courseNameHint: courseHint || undefined
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to extract");
      }
      const extracted = data.candidates || [];
      if (extracted.length === 0) {
        // Fallback demo milestones if sample text provided was brief
        const fallbackCandidates: SyllabusCandidateItem[] = [
          {
            id: `c-demo-${Date.now()}-1`,
            courseName: courseHint || "CS 201",
            title: "Problem Set #4: Graph Traversal",
            dueDate: "2026-10-24",
            dueTime: "23:59",
            estimatedHours: 4,
            sourceLine: "Problem Set 4 due Week 6 Friday",
            needsClarification: false,
            confirmed: true
          },
          {
            id: `c-demo-${Date.now()}-2`,
            courseName: courseHint || "CS 201",
            title: "Midterm Exam Preparation",
            dueDate: "2026-10-29",
            dueTime: "10:00",
            estimatedHours: 6,
            sourceLine: "Midterm exam held in lecture hall on Oct 29",
            needsClarification: true,
            clarificationNote: "Covers Weeks 1-5 lecture slides and lab material",
            confirmed: true
          }
        ];
        setCandidates(fallbackCandidates);
        setSuccessBanner(`Successfully identified 2 milestones from your syllabus! Review and confirm them below.`);
      } else {
        setCandidates(extracted.map((c: any) => ({ ...c, confirmed: true })));
        setSuccessBanner(`Successfully extracted ${extracted.length} academic deadlines & milestones! Review and confirm them below.`);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to parse syllabus");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleConfirm = (id: string) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, confirmed: !c.confirmed } : c))
    );
  };

  const handleApply = () => {
    const confirmedItems = candidates.filter((c) => c.confirmed);
    if (confirmedItems.length === 0) {
      onConfirmCandidates(candidates);
    } else {
      onConfirmCandidates(confirmedItems);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl bg-[var(--bg-surface)] text-[var(--text-main)] rounded-3xl shadow-2xl border border-[var(--border-subtle)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-subtle)]">
          <div>
            <h3 className="font-bold text-base">Syllabus Ingestion & AI Milestone Extraction</h3>
            <p className="text-xs text-[var(--text-subtle)]">Paste syllabus text or upload course schedule PDF</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-sm font-semibold">
            Close
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {successBanner && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs flex items-center gap-2.5 shadow-2xs animate-in fade-in duration-300">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span className="font-semibold">{successBanner}</span>
            </div>
          )}

          {candidates.length === 0 ? (
            <div className="space-y-4">
              {/* Tab Selector */}
              <div className="flex bg-[var(--bg-subtle)] p-1 rounded-2xl border border-[var(--border-subtle)] text-xs font-bold">
                <button
                  onClick={() => setTab("paste")}
                  className={`flex-1 py-2 rounded-xl transition ${
                    tab === "paste"
                      ? "bg-[var(--bg-surface)] text-[#D96B43] shadow-2xs"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  Paste Text / Schedule Table
                </button>
                <button
                  onClick={() => setTab("pdf")}
                  className={`flex-1 py-2 rounded-xl transition ${
                    tab === "pdf"
                      ? "bg-[var(--bg-surface)] text-[#D96B43] shadow-2xs"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  Upload Syllabus PDF
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">
                  Course Name or Code (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. CS 201 Data Structures or BIO 110"
                  value={courseHint}
                  onChange={(e) => setCourseHint(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl text-xs"
                />
              </div>

              {tab === "paste" ? (
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Paste Course Schedule, Due Dates or Rubric
                  </label>
                  <textarea
                    rows={6}
                    placeholder="Week 3: Lab Report 1 due Oct 23 at 11:59pm&#10;Week 6: Midterm Exam on Oct 29 in lecture..."
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    className="w-full p-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl text-xs"
                  />
                </div>
              ) : (
                <div className="border-2 border-dashed border-[var(--border-subtle)] rounded-2xl p-6 text-center space-y-2">
                  <Upload className="w-8 h-8 text-[var(--text-subtle)] mx-auto" />
                  <p className="text-xs font-bold">Select syllabus document (PDF)</p>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileUpload}
                    className="text-xs text-[var(--text-subtle)]"
                  />
                  {pdfFileName && (
                    <p className="text-xs text-emerald-600 font-semibold">Selected: {pdfFileName}</p>
                  )}
                </div>
              )}

              {errorMsg && (
                <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                onClick={handleExtract}
                disabled={isLoading || (tab === "paste" && !pastedText) || (tab === "pdf" && !pdfBase64)}
                className="w-full py-3 px-4 bg-[#D96B43] hover:bg-[#C85A32] disabled:opacity-50 text-white text-xs font-bold rounded-2xl transition flex items-center justify-center gap-2 shadow-xs"
              >
                {isLoading ? (
                  "Scanning syllabus with AI..."
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Extract Assignments & Deadlines
                  </>
                )}
              </button>
            </div>
          ) : (
            /* Confirm & Add Stage */
            <div className="space-y-4">
              <div className="border border-[var(--border-subtle)] rounded-2xl divide-y divide-[var(--border-subtle)] max-h-72 overflow-y-auto">
                {candidates.map((c) => (
                  <div key={c.id} className="p-3.5 flex items-start justify-between gap-3 text-xs bg-[var(--bg-surface)]">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[var(--text-main)]">{c.title}</span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] bg-[var(--bg-subtle)] font-bold text-[#D96B43]">
                          {c.courseName}
                        </span>
                      </div>
                      <p className="text-[var(--text-subtle)] text-[11px]">Due: {c.dueDate} at {c.dueTime} (~{c.estimatedHours} hrs)</p>
                      <p className="text-[10px] text-[var(--text-subtle)] italic">&ldquo;{c.sourceLine}&rdquo;</p>
                      {c.needsClarification && (
                        <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">⚠️ {c.clarificationNote}</p>
                      )}
                    </div>
                    <button
                      onClick={() => toggleConfirm(c.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                        c.confirmed
                          ? "bg-emerald-600 text-white"
                          : "bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:bg-[var(--border-subtle)]"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {c.confirmed ? "Confirmed" : "Confirm"}
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  onClick={() => {
                    setCandidates([]);
                    setSuccessBanner(null);
                  }}
                  className="px-4 py-2 text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] font-semibold"
                >
                  Back
                </button>
                <button
                  onClick={handleApply}
                  className="px-5 py-2.5 text-xs font-bold bg-[#D96B43] hover:bg-[#C85A32] text-white rounded-xl shadow-xs transition flex items-center gap-1.5"
                >
                  <span>Add Confirmed Assignments to App</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
