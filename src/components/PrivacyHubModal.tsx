"use client";

import React, { useState } from "react";
import { Shield, Trash2, Eye, Download, X, AlertTriangle } from "lucide-react";

interface PrivacyHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onWipeData: () => void;
  currentData: any;
}

export const PrivacyHubModal: React.FC<PrivacyHubModalProps> = ({
  isOpen,
  onClose,
  onWipeData,
  currentData
}) => {
  const [showConfirmWipe, setShowConfirmWipe] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5 text-slate-800">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-slate-900">Privacy & Data Transparency Hub</h3>
              <p className="text-xs text-slate-500">Feature S1 & S3: Full control over your local data</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-md transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm text-slate-600">
          {/* Transparency Principles */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-2">
            <h4 className="font-medium text-emerald-900 text-xs uppercase tracking-wider">Our Privacy Guarantees</h4>
            <ul className="text-xs text-emerald-800 space-y-1.5 list-disc pl-4">
              <li><strong>Local-First Storage (S1):</strong> All student profile info, schedules, and tasks live strictly in your browser.</li>
              <li><strong>Constraint-Only Records (S2):</strong> We store time slots like &quot;Busy 16:00–21:00&quot; rather than sensitive personal descriptions.</li>
              <li><strong>Strict Untrusted Boundaries (S5):</strong> Syllabi and notes are treated strictly as read-only untrusted text data.</li>
              <li><strong>Zero LMS / Email Scanning (W1, W2):</strong> We never auto-import passwords, LMS credentials, or email messages.</li>
            </ul>
          </div>

          {/* Stored Data Summary */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-800">Local Stored Items</span>
              <button
                onClick={() => setShowRawJson(!showRawJson)}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" />
                {showRawJson ? "Hide Raw JSON" : "Inspect Raw JSON"}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                <span className="block font-semibold text-slate-800">{currentData?.courses?.length || 0}</span>
                <span className="text-slate-500">Courses</span>
              </div>
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                <span className="block font-semibold text-slate-800">{currentData?.commitments?.length || 0}</span>
                <span className="text-slate-500">Locked Blocks</span>
              </div>
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                <span className="block font-semibold text-slate-800">{currentData?.assignments?.length || 0}</span>
                <span className="text-slate-500">Assignments</span>
              </div>
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                <span className="block font-semibold text-slate-800">{currentData?.studyBlocks?.length || 0}</span>
                <span className="text-slate-500">Study Blocks</span>
              </div>
            </div>

            {showRawJson && (
              <pre className="max-h-48 overflow-y-auto bg-slate-900 text-slate-100 p-3 rounded-lg text-xs font-mono">
                {JSON.stringify(currentData, null, 2)}
              </pre>
            )}
          </div>

          {/* Action Zone: Wipe Data */}
          <div className="pt-2 border-t border-slate-200">
            {!showConfirmWipe ? (
              <button
                onClick={() => setShowConfirmWipe(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-medium rounded-xl transition text-xs"
              >
                <Trash2 className="w-4 h-4" />
                Delete All My Data (Reset to Fresh State)
              </button>
            ) : (
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-rose-800 leading-relaxed">
                    Are you sure? This immediately purges all courses, assignments, study blocks, and conversation history from your browser.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      onWipeData();
                      setShowConfirmWipe(false);
                      onClose();
                    }}
                    className="flex-1 py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs rounded-lg transition"
                  >
                    Yes, Purge Everything
                  </button>
                  <button
                    onClick={() => setShowConfirmWipe(false)}
                    className="py-2 px-3 bg-white border border-slate-300 text-slate-700 text-xs rounded-lg hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
