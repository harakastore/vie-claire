# Project architecture
- Keep annual and 90-day checklist dialogs backed by existing goals records; persist custom board presentation modes and item completion in mission boards, so changing views never duplicates objectives or loses checks.
- Store the 2027 goals checklist as one signed-in-user-owned plan with nested objectives, completion, notes and dates in its dedicated table.
- Keep panel show/hide choices (e.g. hiding the weekly objectives and priorities block) as local device preferences, never as database records, so hiding a section never deletes or alters its data.

- Capture financial and engagement changes with database triggers into user-scoped, read-only activity history, so every entry path is audited.
- Record and correct credit payments through authenticated, credit-row-locking transactional RPCs; apply correction deltas to retain older repayments and audit payment updates.
- Render dated responsibilities from independent schedules and completion logs in daily blocks, never materializing duplicate daily tasks.
- Store responsibility category assignments on responsibility records and reusable user-scoped choices in the autocomplete library, so categories remain available independently of assigned items.
- Keep retired section data intact and redirect their former routes to active related pages, so existing bookmarks remain usable.
- Share responsibility completion logs across the date-range tracker, individual history and daily blocks; invalidate sibling views after updates to keep checkboxes synchronized.
- Keep learning editing in a modal and sport entry/history behind exercise-level dialogs, so overview pages stay focused.
- Use the explicit calorie-entry flag for calorie summaries, so default-zero sports schedules are not counted as food logs.
- Store editable checklist roadmaps (cabinet, sport) as per-user keyed plans in the shared plans table, rendered by one roadmap component, so a new roadmap needs no new table or screen logic.
- Keep the signed-in user object and the page layout stable across token refreshes and navigation, so returning to the tab or changing page never reloads every screen.
- Derive recurring block tasks from their schedules without copying daily tasks, and load completion logs for the selected week so navigating dates never hides scheduled items or loses checks. A carried-over occurrence names the day it was missed, so a report is never mistaken for a task scheduled today.

- Store Sunday reviews separately from annual completion, keyed by owner, Sunday and goal year, with objective snapshots; aggregate progress under caller RLS to preserve weekly history without altering annual checks.
