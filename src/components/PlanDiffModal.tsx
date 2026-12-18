"use client";

import React, { useState, useEffect } from "react";
import { Check, X, AlertTriangle, ArrowRight, ShieldCheck, Clock, Trash2, Edit3, Calendar } from "lucide-react";
import { DayOfWeek, PlanDiffPreviewData, StudyBlock } from "@/types/domain";

interface PlanDiffModalProps {
  data: PlanDiffPreviewData | null;
  onApprove: (adjustedBlocks?: StudyBlock[]) => void;
  onReject: () => void;
}

export const PlanDiffModal: React.FC<PlanDiffModalProps> = ({
  data,
  onApprove,
  onReject
}) => {
  const [editableBlocks, setEditableBlocks] = useState<StudyBlock[]>([]);

  useEffect(() => {
    if (data) {
      setEditableBlocks(data.proposedBlocks || []);
    }
  }, [data]);

  if (!data) return null;

  const handleUpdateBlockDay = (id: string, newDay: DayOfWeek) => {
    setEditableBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, dayOfWeek: newDay } : b))
    );
  };

  const handleUpdateBlockTime = (id: string, start: string, end: string) => {
    setEditableBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, startTime: start, endTime: end } : b))
    );
  };

  const handleRemoveBlock = (id: string) => {
    setEditableBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#EFE8DF] overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EFE8DF] flex items-center justify-between bg-gradient-to-r from-[#FFF9F5] via-white to-[#FDF8F3]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#FAF1EC] text-[#D96B43] rounded-2xl border border-[#F2DEBF]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#242B35]">{data.title || "Proposed Schedule Plan"}</h3>
              <p className="text-xs text-[#6B7280]">Review, optionally adjust slots, and confirm schedule</p>
            </div>
          </div>
          <button
            onClick={onReject}
            className="p-1.5 text-slate-400 hover:text-[#242B35] rounded-xl hover:bg-[#F3EDE2] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs text-[#242B35]">
          <p className="text-[#242B35] leading-relaxed font-normal">{data.summary}</p>

          {/* Overload Warning Banner */}
          {data.overloadWarning && (
            <div className="bg-[#FFF4E5] border border-[#F2DEBF] rounded-2xl p-3.5 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#B87A14] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#B87A14]">Overload Guardrail</h4>
                <p className="text-xs text-[#8C5D0E] mt-0.5 leading-relaxed">{data.overloadWarning}</p>
              </div>
            </div>
          )}

          {/* Interactive Editable Proposed Study Sessions */}
          <div className="border border-[#EFE8DF] rounded-2xl overflow-hidden">
            <div className="bg-[#FAF7F2] px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280] flex items-center justify-between">
              <span>Proposed Study Sessions ({editableBlocks.filter((b) => !b.isProtectedRest).length})</span>
              <span className="text-[10px] text-[#D96B43] lowercase font-semibold">
                (you can adjust days or times below)
              </span>
            </div>
            <div className="divide-y divide-[#EFE8DF] max-h-72 overflow-y-auto">
              {editableBlocks
                .filter((b) => !b.isProtectedRest)
                .map((block) => (
                  <div key={block.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF7F2]/50 transition">
                    <div className="space-y-1">
                      <h4 className="font-bold text-xs text-[#242B35]">{block.title}</h4>
                      <div className="flex items-center gap-2 text-[11px] text-[#6B7280]">
                        <span className="px-1.5 py-0.5 rounded bg-[#FAF1EC] text-[#D96B43] font-bold">
                          {block.durationMins || 90}m session
                        </span>
                        <span>Capped focus block</span>
                      </div>
                    </div>

                    {/* Adjust Day and Time Controls */}
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={block.dayOfWeek}
                        onChange={(e) => handleUpdateBlockDay(block.id, e.target.value as DayOfWeek)}
                        className="px-2 py-1 bg-white border border-[#EFE8DF] rounded-xl text-xs font-semibold text-[#242B35]"
                      >
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>

                      <input
                        type="time"
                        value={block.startTime}
                        onChange={(e) => handleUpdateBlockTime(block.id, e.target.value, block.endTime)}
                        className="px-2 py-1 bg-white border border-[#EFE8DF] rounded-xl text-xs font-mono"
                      />
                      <span className="text-slate-400 text-xs">–</span>
                      <input
                        type="time"
                        value={block.endTime}
                        onChange={(e) => handleUpdateBlockTime(block.id, block.startTime, e.target.value)}
                        className="px-2 py-1 bg-white border border-[#EFE8DF] rounded-xl text-xs font-mono"
                      />

                      <button
                        onClick={() => handleRemoveBlock(block.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                        title="Remove this block from proposed schedule"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-[#FAF7F2] border-t border-[#EFE8DF] flex items-center justify-between">
          <button
            onClick={onReject}
            className="px-4 py-2 rounded-2xl text-xs font-semibold text-[#6B7280] hover:text-[#242B35] hover:bg-[#EFE8DF] transition"
          >
            Keep Existing Schedule
          </button>
          <button
            onClick={() => onApprove(editableBlocks)}
            className="px-5 py-2.5 rounded-2xl text-xs font-bold text-white bg-[#D96B43] hover:bg-[#C85A32] shadow-sm shadow-[#D96B43]/20 transition flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            Approve & Apply to Calendar
          </button>
        </div>
      </div>
    </div>
  );
};
