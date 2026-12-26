# 3D Modern Blue School – SMS (GitHub Pages)

A static school management website. The database is `data/db.json`, and GitHub Pages serves the site live.

## Files
```
index.html        the app (single page)
data/db.json      the database (see data/README.md for the schema)
.nojekyll         tells GitHub Pages to serve every file as-is
```

## Deploy to GitHub Pages
1. Create a new repository on GitHub, for example `school-sms`. Set it to **Public**, or use a paid plan for a private Pages site.
2. Upload these files, or push them with git:
   ```bash
   git init
   git add .
   git commit -m "Initial school SMS"
   git branch -M main
   git remote add origin https://github.com/<your-user>/school-sms.git
   git push -u origin main
   ```
3. Open **Settings → Pages**. Under **Build and deployment**, choose **Source: Deploy from a branch**, **Branch: main**, **Folder: / (root)**, then click **Save**.
4. After about a minute the site is live at `https://<your-user>.github.io/school-sms/`.

## Run locally
`fetch()` does not work when you open the file directly (`file://`), so start a small server:
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000.

## Important: privacy
GitHub Pages sites are **public**, and `data/db.json` is readable by anyone who visits the URL. The seed data includes student names, dates of birth, phone numbers, and addresses. Before you publish real records, do one of these:
- replace the data with anonymized or fictional records, or
- use a private backend such as Supabase or Firebase with authentication and row-level security, and point the app there instead of `db.json`.

This static setup is suitable for a demo, a portfolio, or a public school information site. It is not suitable for storing real student records.
