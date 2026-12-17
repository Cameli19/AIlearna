"use client";

import React, { useState } from "react";
import { Upload, FileText, Check, Plus, AlertCircle, Sparkles } from "lucide-react";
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
      setCandidates(data.candidates || []);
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
      onConfirmCandidates(candidates); // Confirm all if none explicitly toggled
    } else {
      onConfirmCandidates(confirmedItems);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-semibold text-lg text-slate-900">Syllabus Ingestion & Confirm (O3)</h3>
            <p className="text-xs text-slate-500">Pasted syllabus text or PDF upload with mandatory human review</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-sm">
            Close
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {candidates.length === 0 ? (
            <div className="space-y-4">
              {/* Mode Tabs */}
              <div className="flex border-b border-slate-200">
                <button
                  onClick={() => setTab("paste")}
                  className={`py-2 px-4 text-xs font-semibold border-b-2 transition ${
                    tab === "paste"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:text-slate-700"
                  }`}
                >
                  Paste Text
                </button>
                <button
                  onClick={() => setTab("pdf")}
                  className={`py-2 px-4 text-xs font-semibold border-b-2 transition ${
                    tab === "pdf"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:text-slate-700"
                  }`}
                >
                  Upload Syllabus PDF
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Course Name / Code (Optional)
                </label>
                <input
                  type="text"
                  value={courseHint}
                  onChange={(e) => setCourseHint(e.target.value)}
                  placeholder="e.g. CS 201: Data Structures"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              {tab === "paste" ? (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Paste Syllabus Schedule or Assignment Excerpt
                  </label>
                  <textarea
                    rows={6}
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    placeholder="Week 5: Binary Search Trees Homework due Thursday Dec 24 at 11:59 PM. Lab 3 due Friday Dec 25."
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              ) : (
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center space-y-2">
                  <Upload className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-xs text-slate-600">Select your syllabus PDF to scan for assignments</p>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileUpload}
                    className="text-xs text-slate-500"
                  />
                  {pdfFileName && <p className="text-xs font-medium text-indigo-600">{pdfFileName}</p>}
                </div>
              )}

              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {errorMsg}
                </div>
              )}

              <button
                onClick={handleExtract}
                disabled={isLoading || (tab === "paste" && !pastedText) || (tab === "pdf" && !pdfBase64)}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2 shadow-sm shadow-indigo-200"
              >
                {isLoading ? (
                  "Scanning syllabus with Gemini..."
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Extract Assignments & Deadlines
                  </>
                )}
              </button>
            </div>
          ) : (
            /* Confirm & Fix Stage */
            <div className="space-y-4">
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-3 text-xs text-indigo-900">
                <strong>Confirm & Fix (O3):</strong> Check the extracted deadlines below. In our privacy model, no assignments are saved to your plan until you explicitly confirm them.
              </div>

              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {candidates.map((c) => (
                  <div key={c.id} className="p-3 flex items-start justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">{c.title}</span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 font-medium text-slate-700">
                          {c.courseName}
                        </span>
                      </div>
                      <p className="text-slate-500 text-[11px]">Due: {c.dueDate} at {c.dueTime} (~{c.estimatedHours} hrs)</p>
                      <p className="text-[10px] font-mono text-slate-400">&ldquo;{c.sourceLine}&rdquo;</p>
                      {c.needsClarification && (
                        <p className="text-[11px] text-amber-700 font-medium">⚠️ {c.clarificationNote}</p>
                      )}
                    </div>
                    <button
                      onClick={() => toggleConfirm(c.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1 ${
                        c.confirmed
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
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
                  onClick={() => setCandidates([])}
                  className="px-3 py-2 text-xs text-slate-600 hover:text-slate-800"
                >
                  Back
                </button>
                <button
                  onClick={handleApply}
                  className="px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm transition"
                >
                  Add Confirmed Assignments
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
