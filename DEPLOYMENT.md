# 🚀 WAEC PREP APP — Deployment Guide
**by ExamEdge**

---

## What You Have

Your app is a fully offline-capable **Progressive Web App (PWA)**. Students can:
- Use it in any Android browser
- Install it to their home screen like a real app
- Use it **completely offline** after first load

---

## Step 1 — Create a GitHub Account

1. Go to **https://github.com**
2. Click **Sign up**
3. Enter your email, create a password, choose a username (e.g. `examedge`)
4. Verify your email address
5. You now have a free GitHub account

---

## Step 2 — Create a New Repository

1. Once logged in, click the **green "New" button** (top left, next to your username)
2. Fill in the details:
   - **Repository name:** `waec-prep-app`
   - **Description:** WAEC Practice App by ExamEdge
   - **Visibility:** ✅ Public (required for free GitHub Pages)
   - **Add README:** ✅ Check this box
3. Click **Create repository**

---

## Step 3 — Upload Your App Files

> You need to upload ALL the files in the `waec-prep` folder.

1. Inside your new repository, click **"uploading an existing file"** (or "Add file → Upload files")
2. On your computer, open the `waec-prep` folder
3. Select ALL files and folders inside it:
   - `index.html`
   - `config.js`
   - `sw.js`
   - `manifest.json`
   - `css/` (folder)
   - `js/` (folder)
   - `data/` (folder)
   - `public/` (folder)
4. Drag and drop them all into the GitHub upload area
5. Scroll down, write a commit message: `Initial upload`
6. Click **Commit changes**

> ⚠️ **Important:** GitHub doesn't let you drag a folder directly in some browsers.
> If folders don't upload, use the method below.

### Alternative upload method (recommended):
1. Install **GitHub Desktop** from https://desktop.github.com
2. Clone your repository to your computer
3. Copy all your app files into the cloned folder
4. Open GitHub Desktop → it will show all the new files
5. Write a commit message and click **Commit to main**
6. Click **Push origin**

---

## Step 4 — Enable GitHub Pages

1. In your repository, click the **Settings** tab (top menu)
2. Scroll down to the **Pages** section (left sidebar → "Pages")
3. Under **Source**, select:
   - **Branch:** `main`
   - **Folder:** `/ (root)`
4. Click **Save**
5. Wait **1–2 minutes**
6. GitHub will show you your live URL:

```
https://examedge.github.io/waec-prep-app
```

✅ **Your app is now live!**

---

## Step 5 — Test Your App

1. Open the URL on your **Android phone** in Chrome
2. You should see the WAEC Prep App load
3. Chrome will show a banner: **"Add to Home Screen"** — tap it
4. The app icon will appear on your home screen
5. Open it — it works like a real app!

### Test offline:
1. Install the app (Step 3 above)
2. Turn on **Airplane mode**
3. Open the app
4. ✅ It should still work perfectly

---

## Step 6 — Share With Students

Share your app link:
```
https://examedge.github.io/waec-prep-app
```

Students just need to:
1. Open the link in Chrome on Android
2. Tap **"Add to Home Screen"** when prompted
3. Done — installed like a real app, works offline

---

## How to Add More Questions Later

1. Open your `data/questions/` folder
2. Find the subject file (e.g. `mathematics.json`)
3. Add new questions following this format:

```json
{
  "id": "math_011",
  "subject": "mathematics",
  "topic": "Algebra",
  "year": 2022,
  "question": "Your question here?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "answer": "Option A",
  "explanation": "Explain why Option A is correct.",
  "difficulty": "easy"
}
```

4. Save the file
5. Upload the updated file to GitHub (drag and drop, same as Step 3)
6. Students tap **🔄 Refresh** in the app to get new questions

---

## How to Add a New Subject

1. Add the subject to `data/subjects.json`:
```json
{ "id": "civic_education", "name": "Civic Education", "icon": "🏛️", "color": "#0EA5E9" }
```

2. Create a new file: `data/questions/civic_education.json`
3. Upload both files to GitHub
4. No other code changes needed ✅

---

## Adding a Custom Logo

1. Create a square image (PNG format)
2. Save two sizes:
   - `public/icon-192.png` (192×192 pixels)
   - `public/icon-512.png` (512×512 pixels)
3. Upload to GitHub
4. The app icon will update automatically

---

## Optional: Custom Domain

If you want a custom URL like `waecprep.com.ng`:

1. Buy a domain from any Nigerian registrar (e.g. **Whogohost**, **QServers**)
2. In GitHub Pages settings → **Custom domain** → enter your domain
3. Follow GitHub's DNS instructions
4. Your app will be live at your custom domain

---

## Troubleshooting

| Problem | Solution |
|---|---|
| App not loading | Wait 2 mins after enabling Pages, then hard refresh |
| Offline not working | Make sure you visited the app online first (to cache files) |
| Questions not updating | Tap 🔄 Refresh button inside the app |
| Install prompt not showing | Open in Chrome (not Samsung browser or Firefox) |
| Files not uploading | Use GitHub Desktop app instead |

---

## Quick Reference

| Item | Value |
|---|---|
| App URL | `https://[your-username].github.io/waec-prep-app` |
| Hosting cost | **Free** |
| Custom domain cost | ~₦5,000–₦10,000/year |
| Play Store | Not needed (PWA installs from browser) |
| Updates | Upload new files to GitHub → students refresh |

---

*WAEC PREP APP is a practice tool. It is not affiliated with or endorsed by the West African Examinations Council (WAEC).*
