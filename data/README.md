# Database schema (data/db.json)

`db.json` is the single source of truth for the site. Each top-level key is a table:

| Table | Key fields |
|---|---|
| `school` | name, englishName, academicYear, semester, shift, address, phone, email |
| `students` | id, name, gender, dob, grade, parent, phone, address, status, attendance |
| `teachers` | id, name, qualification, subject, classAssigned, salary, phone, rating |
| `subjects` | id, name, level, hours |
| `classes` | id, name, level, room, capacity, count, teacher |
| `homework` | id, title, subject, grade, due, status, link |
| `scores` | id, student, grade, khmer, math, physics, english |
| `finance` | id, student, type, amount, discount, status, date |
| `expenses` | id, item, amount, date |
| `hr` | id, name, role, dept, salary, leave |
| `books` | id, title, category, isbn, status, borrower |
| `notifications` | id, title, type, date, read |
| `health` | id, student, allergy, emergency, note |
| `events` | id, title, type, date, place |
| `auditLogs` | time, action |
| `meta` | version (bump this when you change db.json), source, schemaVersion |

## How to update the data
1. Edit `db.json` (keep valid JSON, use a JSON validator).
2. Increase `meta.version`, for example `2027.01.05-1`. This makes every browser load the new seed.
3. Commit and push. GitHub Pages redeploys in about a minute.

Changes made inside the web app are stored only in that browser (localStorage). Use **Settings → ទាញយក Backup JSON** to export them, then merge them into `db.json`.
