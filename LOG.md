# Implementation Log & Architecture Summary

## 1. Project Overview & Deliverables
- **Application**: **Camellia — AI Student Time-Management Coach**
- **Prototype Scope**: Dual-mode time-management platform (`Collaborative` + `Student-led`) for university students, backed by deterministic scheduling code and server-side Google Gemini models (`gemini-4-hydrogen`).
- **Demo Deployment**: Running locally on `http://localhost:3000` via Next.js production server.
- **Repository Location**: `/Users/yas/Desktop/CS Projects/DSV Buildathon 2026`

---

## 2. Tools & Skills Utilized

| Tool / Skill | Role & Usage |
|---|---|
| `gemini-api-dev` Skill | Looked up current active Gemini models (`gemini-4-hydrogen`, `gemini-4-carbon`, `gemini-4-neon`), `@google/genai` SDK usage patterns, and server-side structured JSON schemas via Interactions API. |
| `gemini_search_docs` / `gemini_get_doc` | Verified up-to-date SDK types (`TextResponseFormat`, inline document/PDF `data: base64`, `mime_type: application/pdf`). |
| `read_file` | Read the feature review spreadsheet (`AI Student Coach – Feature Review.xlsx`), mentor design summary (`AI Time-Management Coach.pdf`), and user stories (`User stories.pdf`). |
| `run_command` | Tested sandbox environments, verified Node.js/npm environments, executed TypeScript compilation, and started the production demo server. |
| `write_file` / `edit_file` | Authored Next.js App Router structure, TypeScript domain models, deterministic scheduling algorithms, API routes, and Tailwind components. |
| `update_steps` / `update_focus` | Maintained live execution status and phase tracking. |

---

## 3. Step-by-Step Implementation Summary

1. **Domain Modeling & Type Safety (`src/types/domain.ts`)**:
   - Defined `StudentProfile` (mode, 90m session cap, travel padding, 1 nudge/day limit `A8`).
   - Defined `Course`, `FixedCommitment` (`locked: true` `S13`), `Assignment`, `AssignmentStep` (`B1`, `B2`), and `StudyBlock`.
   - Defined `PlanDiffPreviewData` for deterministic human-in-the-loop approval gating (`P5`, `A3`).
   - Defined `SyllabusCandidateItem` for untrusted data parsing (`O3`, `S5`).

2. **Deterministic Scheduling & Guardrail Engine (`src/lib/scheduler.ts`)**:
   - **`validateStudentPlan()`**: Evaluates any student-authored schedule against the 90m focus cap (`O9`), missing travel padding (`O8`), locked commitment collisions (`S13`), and deadline constraints.
   - **`generateDeterministicSchedule()`**: Places uncompleted steps around locked commitments and protected rest blocks (`P9`), respecting preferred study windows and detecting overload (`P4`).

3. **Demo Personas & Seed Data (`src/lib/demoPresets.ts`)**:
   - **Daniel Preset**: Sophomore barista (15h/wk), CS 201 + BIO 110, Collaborative mode, procrastinator journey.
   - **Shauna Preset**: Senior student + city coordinator, URB 402 + POL 310, Student-led mode, over-committer journey (includes a 2-hour study block designed for the coach to flag during testing).
   - **Start Fresh**: Blank onboarding state with visible defaults (`O1`, `O5`).

4. **Server-Side API Routes (`src/app/api/coach/*`)**:
   - `extract-syllabus/route.ts`: Processes pasted text or uploaded PDF base64. Uses strict untrusted-data boundary prompt (`S5`). Returns structured deadline candidates with clarification flags.
   - `breakdown/route.ts`: Breaks assignments into manageable sub-90m steps (`B1`, `B2`) with optional "Show me how" guidance (`B3`).
   - `review-plan/route.ts`: Executes deterministic validation first (`S6`), then formats compassionate, non-judgmental feedback (`R5`).
   - `reflect/route.ts`: Adapts weekly review depth depending on Collaborative vs. Student-led mode (`R1`).
   - *Resilience*: All API routes feature deterministic mock fallbacks so the app remains fully functional for demoing even if no `GEMINI_API_KEY` is provided.

5. **Split-Pane UI Architecture**:
   - **Top Bar**: Instant persona switching (`Daniel`, `Shauna`, `Start Fresh`), mode indicator, and one-click access to the Privacy Hub (`S3`).
   - **Calendar Pane (`src/components/WeeklyCalendar.tsx`)**: 7-day grid showing locked commitments with travel buffers, protected rest, first-week guesses (`P6`), and manual block authoring.
   - **Task Breakdown (`src/components/TaskBreakdownPanel.tsx`)**: Multi-course tasks, accordion steps, one-tap step completion (`D2`), and one-tap actual time check (`Took less / about / more` `D4`).
   - **AI Coach Chat (`src/components/CoachChat.tsx`)**: Interactive guidance stream, "Why this suggestion?" toggle (`X2`), Fast-Forward simulation (`X4`), and 1-nudge/day indicator (`A8`).
   - **Approval Modal (`src/components/PlanDiffModal.tsx`)**: Mandatory before-and-after schedule change preview (`P5`, `A3`).
   - **Privacy Hub (`src/components/PrivacyHubModal.tsx`)**: Inspectable JSON storage summary and one-tap "Delete All Data" button (`S1`, `S3`).
   - **Syllabus Modal (`src/components/SyllabusImportModal.tsx`)**: Tabbed paste/PDF import with mandatory "Confirm & Fix" checklist before tasks are added (`O3`).

6. **Build & Production Verification**:
   - Fixed relative imports to standard `@/*` alias pathing.
   - Compiled with `npm run build` (Next.js 14, 0 TypeScript errors).
   - Launched demo server on port 3000 (`npm run start -- -p 3000`).

---

## 4. Testing Checklist for Judges & Evaluators

### A. Persona & Mode Switching
- [ ] **Daniel Persona**: Click `Daniel (Collab)` on the top bar. Verify that his barista shifts (Mon/Wed/Fri 16:00–21:00) and CS/BIO lectures are marked with a lock icon (`Locked`) and show `+20m travel`.
- [ ] **Shauna Persona**: Click `Shauna (Student-Led)`. Verify that mode switches to `Student-led` and loads her city coordinator commitments.
- [ ] **Mode Graduation (`R4`)**: In Daniel's view, click "Switch to Student-led" in the coach chat header. Verify that all tasks and calendar blocks remain intact without data loss.

### B. Deterministic Scheduling & Plan Approval Gate (`P1`, `P5`, `A3`, `S6`)
- [ ] Click **"Draft Weekly Plan (P1)"** in the chat quick ribbon.
- [ ] Verify that the **Plan Diff Preview** modal appears.
- [ ] Verify that no schedule blocks are modified until you explicitly click **"Approve & Apply to Calendar"**.
- [ ] Test **"Reject / Keep Existing"** and confirm that the previous calendar remains unchanged.

### C. Student-Led Coach Review (`R5`)
- [ ] Switch to **Shauna (Student-Led)**.
- [ ] Click the green **"Coach Review My Plan (R5)"** button above the calendar.
- [ ] Verify that the review flags Shauna's 2-hour "Zoning impact analysis" block on Thursday for exceeding the 90-minute focus cap (`O9`).

### D. Re-Planning & Fast-Forward Simulation (`X4`, `A2`)
- [ ] On Daniel's view, click **"Fast-Forward (X4)"** in the chat quick ribbon.
- [ ] Verify that an extra Thursday barista shift (16:00–20:00) is added.
- [ ] Verify that the system generates a **Change Preview** modal that shifts Daniel's conflicting study block to Saturday morning, keeping Sunday rest protected.

### E. Task Execution & One-Tap Time Checks (`D2`, `D4`)
- [ ] In the bottom-left **Multi-Course Tasks** panel, click the checkbox on an uncompleted step (e.g., "Draft Methods & Results sections").
- [ ] Verify that it strikes through and shows the one-tap time check: `[Less] [About] [More]`.
- [ ] Click `[More]`. Verify that the coach acknowledges the time check in the chat stream.

### F. Syllabus Ingestion & Confirm Gate (`O3`, `S5`)
- [ ] Click **"📄 Ingest Syllabus (O3)"** in the chat ribbon.
- [ ] Paste sample syllabus text or upload a PDF.
- [ ] Click **"Extract Assignments & Deadlines"**.
- [ ] Verify that the extracted deadlines appear in a **"Confirm & Fix"** table.
- [ ] Verify that items are only added to your task list when confirmed.

### G. Privacy Hub & Data Deletion (`S1`, `S3`)
- [ ] Click **"Privacy Hub"** in the top navigation bar.
- [ ] Inspect the count of locally stored courses, locked commitments, and study blocks.
- [ ] Click **"Inspect Raw JSON"** to verify that only constraint data is stored (no sensitive diary notes or email contents).
- [ ] Click **"Delete All My Data"** and confirm. Verify that all local state purges immediately.

---

## 5. Potential Weaknesses & Development Observations

1. **Local-First State vs. Multi-Device Sync**:
   - *Behavior*: In Prototype #1, state is stored in client-side React memory / browser local storage.
   - *Observation*: Refreshing the page returns to the selected demo preset. In a production v2, local IndexedDB persistence with optional end-to-end encrypted backup would allow cross-device sync.

2. **API Key Fallback**:
   - *Behavior*: If `GEMINI_API_KEY` is not present in `.env.local`, the backend automatically falls back to deterministic mock data rather than crashing.
   - *Recommendation*: For live LLM extraction during testing, ensure a valid `GEMINI_API_KEY` is set in `.env.local` and restart the server.

3. **Calendar Drag-and-Drop**:
   - *Behavior*: Study blocks can be added via the "Add Block" form and deleted via the trash icon, but full drag-and-drop between days is represented via the Change Preview modal (`A3`).
   - *Roadmap*: Full calendar drag-and-drop event handlers can be wired directly to the diff generator in Prototype #2.

4. **PDF OCR on Scanned Images**:
   - *Behavior*: Gemini's multimodal PDF support handles native and scanned PDFs. However, very large documents (>20MB) should be chunked or pre-filtered using the Files API rather than passed inline as Base64.
