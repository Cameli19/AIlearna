"use client";

import React from "react";
import { Check, X, AlertTriangle, ArrowRight, ShieldCheck, Clock } from "lucide-react";
import { PlanDiffPreviewData } from "@/types/domain";

interface PlanDiffModalProps {
  data: PlanDiffPreviewData | null;
  onApprove: () => void;
  onReject: () => void;
}

export const PlanDiffModal: React.FC<PlanDiffModalProps> = ({
  data,
  onApprove,
  onReject
}) => {
  if (!data) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-indigo-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-slate-900">{data.title || "Proposed Schedule Plan"}</h3>
              <p className="text-xs text-slate-500">Feature P5 & A3: Human-in-the-Loop Approval Gate</p>
            </div>
          </div>
          <button
            onClick={onReject}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-md transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-sm text-slate-600">
          <p className="text-slate-700 leading-relaxed font-normal">{data.summary}</p>

          {/* Overload Warning Banner (P4) */}
          {data.overloadWarning && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-900">Overload Detected (P4)</h4>
                <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">{data.overloadWarning}</p>
              </div>
            </div>
          )}

          {/* Proposed Diffs */}
          <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
            <div className="bg-slate-50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Proposed Schedule Changes ({data.diffs.length})
            </div>
            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
              {data.diffs.map((diff) => (
                <div key={diff.id} className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-50/50">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        diff.type === "add" ? "bg-emerald-100 text-emerald-700" :
                        diff.type === "move" ? "bg-blue-100 text-blue-700" : "bg-rose-100 text-rose-700"
                      }`}>
                        {diff.type}
                      </span>
                      <span className="font-medium text-slate-800">{diff.block.title}</span>
                    </div>
                    <p className="text-slate-500 text-[11px]">{diff.reason}</p>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {diff.block.dayOfWeek} {diff.block.startTime}–{diff.block.endTime}
                    </span>
                    <span className="block text-[10px] text-slate-400">({diff.block.durationMins} mins)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            onClick={onReject}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 transition"
          >
            Reject / Keep Existing
          </button>
          <button
            onClick={onApprove}
            className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            Approve & Apply to Calendar
          </button>
        </div>
      </div>
    </div>
  );
};
