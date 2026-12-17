# Implementation Log & Architecture Summary

## 1. Project Overview & Deliverables
- **Application**: **Allearna — AI Student Time-Management Coach**
- **Architecture**: Production-ready, student-first executive functioning and time-management platform (`Collaborative` + `Student-Led` modes), backed by deterministic scheduling logic and Google Gemini models (`gemini-4-hydrogen`).
- **Deployment**: Next.js App Router standalone build on `http://localhost:3000` (and ready for Cloud Run / Firebase App Hosting container deployment).
- **Repository Location**: `/Users/yas/Desktop/CS Projects/DSV Buildathon 2026`

---

## 2. Tools & Skills Utilized

| Tool / Skill | Role & Usage |
|---|---|
| `gemini-api-dev` Skill | Configured current Google Gemini API SDK patterns (`@google/genai` Interactions API, structured JSON response formats, system instructions). |
| `gemini_search_docs` / `gemini_get_doc` | Verified current model endpoints, parameters, and structured JSON output specifications. |
| `read_file` / `edit_file` | Audited user feedback, removed spreadsheet cell references, updated component styling, and refined API endpoints. |
| `run_command` | Executed grep audits, verified zero spreadsheet tags/demo badges, and performed Next.js production builds (`npm run build`). |
| `update_steps` / `update_focus` | Tracked multi-phase implementation progress across backend and frontend. |

---

## 3. Feedback Refinements & Feature Implementations

1. **Production Polishing & Demo Indicator Removal**:
   - Rebranded the application from Camellia to **Allearna** across all views, headers, metadata, and coaching dialogs.
   - Removed all hackathon/prototype badges and spreadsheet cell codes (`O1-O9`, `P1-P10`, `S1-S15`, `A1-A8`, `X1-X4`, `R1-R5`, `B1-B3`, `D1-D4`) from all user-facing UI labels, modals, and coaching advice.

2. **Editable Personas as Onboarding Templates**:
   - Maintained Daniel (Collaborative) and Shauna (Student-Led) as starter templates demonstrating mode mechanics.
   - Added a **"Customize Profile"** modal allowing students to change their name, toggle coaching mode, adjust session caps, and add or delete courses and fixed commitments.
   - Enabled deletion of fixed commitments directly from the schedule.

3. **Truly Interactive Conversational AI Coach (`/api/coach/chat`)**:
   - Built an interactive chat endpoint powered by `gemini-4-hydrogen` with contextual history and student state (courses, commitments, deadlines, mode).
   - Replaced static fallback messages with tailored, conversational responses addressing scheduling, assignments, time management, overwhelm, and adjustments.

4. **Weekly Calendar Enhancements (`src/components/WeeklyCalendar.tsx`)**:
   - **Time Format Toggle**: Added an active toggle switch between **12h (AM/PM)** and **24h (Military)** time formats.
   - **Separate Time-Padding Blocks**: Buffer and travel padding are now rendered as distinct visual blocks placed *directly before* each commitment on the calendar.
   - **Clickable / Expandable Blocks**: Clicking any calendar block (commitment, study block, rest block, or travel buffer) opens an interactive detail modal with context and management actions.
   - **Full-Day Scrolling**: Expanded calendar column height with smooth scrolling so all events (morning to late night) are accessible.

5. **Customized Task Breakdown (`/api/coach/breakdown`)**:
   - Upgraded breakdown generation with domain-aware logic: analyzes assignment title and course (e.g. biology lab report, data structures coding project, midterm exam, policy proposal) to generate tailored, actionable steps rather than boilerplate tasks.
   - Updated syllabus import to immediately equip imported assignments with customized steps.

---

## 4. Testing Checklist for Users & Evaluators

### A. Persona Templates & Customization
- [ ] **Template Switcher**: Switch between Daniel (Collaborative), Shauna (Student-Led), and Blank Canvas.
- [ ] **Customize Profile**: Click "Customize Profile" in the top bar. Edit student name (e.g. your own name), adjust session cap, add/remove courses, or add/remove work shifts.

### B. Interactive AI Coach Chat
- [ ] In the right-hand chat drawer, ask Allearna natural questions:
  - *"I'm feeling overwhelmed with my CS midterm and biology lab, how should I start?"*
  - *"Can you help me balance my shifts with my assignments?"*
- [ ] Confirm that Allearna responds conversationally with context-aware advice rather than repeating a canned message.

### C. Weekly Calendar Features
- [ ] **Time Format**: Click the **12h (AM/PM)** and **24h** toggle in the calendar header; verify times update across all blocks.
- [ ] **Travel / Buffer Blocks**: Verify that travel padding appears as a distinct block directly before each fixed commitment.
- [ ] **Click to Expand**: Click any calendar block (class, shift, study block, or buffer) to open the details modal.
- [ ] **Full Scrolling**: Scroll down inside the calendar grid to confirm late evening events (e.g., 16:00–21:00 shifts) are visible.

### D. Customized Task Breakdown
- [ ] In the **Multi-Course Tasks & Steps** panel, click **"Break Down"** on different assignments (e.g., Biology Lab Report vs. CS 201 Midterm).
- [ ] Verify that each assignment receives customized, domain-specific steps tailored to its specific subject matter.
- [ ] Click **"Show me how to start"** to receive starter guidance for the first milestone.

### E. Privacy & Transparency
- [ ] Open the **Privacy Hub** in the top bar. Inspect stored items and verify data remains local to your browser session.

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
