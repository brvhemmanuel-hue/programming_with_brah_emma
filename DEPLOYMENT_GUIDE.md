# Deployment Guide: Programming with Brah Emma

This guide takes you from the downloaded project to a live website, step by step. You do not need to be an expert. Follow the steps in order and tick each checkpoint before moving on.

**What each service does**

| Service | Job | Cost |
|---|---|---|
| **GitHub** | Stores your project code online | Free |
| **Neon** | The database (users, courses, lessons, progress) | Free plan available |
| **Vercel** | Hosts and runs the website | Free "Hobby" plan available |
| **Vercel Blob** | Stores course pictures and PDF/PPT files | Free allowance on Hobby |
| **YouTube** | Hosts your lesson videos | Free |

Plans and limits can change, so check each company's pricing page.

**Time needed:** about 45 to 60 minutes the first time.

**The order:** 1. Prepare files → 2. GitHub → 3. Neon (database) → 4. Vercel (deploy) → 5. Vercel Blob (files) → 6. Test → 7. Go live.

---

## Step 0. Before you start

1. Unzip `programming-with-brah-emma.zip`. You will get a folder called `brahemma`.
2. Open it. You should see `package.json`, `vercel.json`, `index.html`, and folders called `src`, `server`, `api`, `prisma`, `public`.
3. Open the `database` folder inside it. It holds the three SQL files you need: `neon-database.sql`, `create-admin.sql` and `migrate-latest.sql` (the last one is only for older setups).
4. Make a note-taking file (Notepad) to paste the secret values you will collect. **Never share these publicly.**

---

## Step 1. Put the code on GitHub

### 1.1 Create an account
Go to **github.com** and sign up (free). Verify your email.

### 1.2 Create a new repository
1. Click the **+** at the top right, then **New repository**.
2. Repository name: `programming-with-brah-emma`.
3. Choose **Private**.
4. Do **not** tick "Add a README". Click **Create repository**.

### 1.3 Upload the files (easiest way, no software needed)
1. On the empty repository page, click the link **uploading an existing file**.
2. Open the unzipped `brahemma` folder on your computer, press **Ctrl + A** to select everything **inside** it, and drag it all into the GitHub page.
   - Drag the **contents**, not the `brahemma` folder itself. `package.json` must end up at the top level of the repository, not inside another folder.
3. Wait for all files to finish uploading. Scroll down and click **Commit changes**.

**Checkpoint:** On your repository page you should see `package.json`, `vercel.json`, `src`, `server`, `api`, `prisma`, `public` listed. If you only see one folder named `brahemma`, you uploaded the wrong level: delete the repository and try again.

If a file named `.env` ever exists on your computer, do not upload it. The project already ignores it.

### Optional: using Git commands instead
If you know Git, run in the project folder:
```
git init
git add .
git commit -m "first version"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/programming-with-brah-emma.git
git push -u origin main
```

---

## Step 2. Create the database on Neon

### 2.1 Create the project
1. Go to **neon.tech** and sign up (you can use your GitHub account).
2. Click **Create project** (or **New project**).
3. Name: `brahemma`. Choose the **region** closest to your students (pick a nearby one, for example in Europe if no Africa option). Keep the default Postgres version. Click **Create**.

### 2.2 Create the tables
1. In Neon, open **SQL Editor** from the left menu.
2. Open `database/neon-database.sql` from the project folder in Notepad, copy **everything**, paste it into the SQL Editor and click **Run**.
3. You should see a success message. Run it **only once**.
4. Next, open `database/create-admin.sql`, copy everything, paste it into the SQL Editor and click **Run**. This creates your admin login:
   - Email: `admin111@gmail.com`
   - Password: `Admin123`

**Checkpoint:** Open **Tables** in Neon. You should see `User`, `Course`, `Lesson` (plus `Enrollment` and `Progress`, which the site no longer uses). In the SQL Editor, run `SELECT email, role FROM "User";` and confirm your admin row shows `ADMIN`.

> **Already ran an older version of the database file?** Run `database/migrate-latest.sql` once instead. It is safe to run twice.

### 2.3 Copy the two connection strings
1. On your project dashboard click **Connect**.
2. You will see a connection string. There is a switch called **Connection pooling**.
   - **ON** gives the **pooled** string. The host contains `-pooler`. Copy it into your notes as **DATABASE_URL**.
   - **OFF** gives the **direct** string. Copy it into your notes as **DIRECT_URL**.
3. Clean both strings:
   - If a string ends with `&channel_binding=require`, **delete that part**. (It can stop the site connecting.)
   - At the end of the **pooled** one (DATABASE_URL), add `&pgbouncer=true`.

They should look like this (yours will have different letters):
```
DATABASE_URL = postgresql://USER:PASSWORD@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require&pgbouncer=true
DIRECT_URL   = postgresql://USER:PASSWORD@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require
```
These contain your database password. Keep them private.

---

## Step 3. Deploy on Vercel

### 3.1 Create an account and import the project
1. Go to **vercel.com** and sign up with **Continue with GitHub** (Hobby/free plan).
2. Click **Add New…**, then **Project**.
3. Find `programming-with-brah-emma` and click **Import**. (If it is not listed, click **Adjust GitHub App Permissions** and allow access to that repository.)

### 3.2 Settings on the import screen
- **Framework Preset:** Vite (Vercel usually detects it).
- **Root Directory:** `./` (leave as is).
- **Build Command:** `npm run build`.
- **Output Directory:** `dist`.

### 3.3 Add Environment Variables (before clicking Deploy)
Open **Environment Variables** and add these three, one at a time (Name, Value, Add):

| Name | Value |
|---|---|
| `DATABASE_URL` | the pooled string from Step 2.3 |
| `DIRECT_URL` | the direct string from Step 2.3 |
| `JWT_SECRET` | a long random phrase, 40+ characters, e.g. mash the keyboard: `kd83jf92hs0aQz7xLm41pWc9vB2nT6yR8eU3` (make your own; never reuse it elsewhere) |

Leave all three ticked for Production, Preview and Development. You do not need any other variable. The file storage key is added automatically in Step 4.

### 3.4 Deploy
Click **Deploy** and wait a couple of minutes. When it shows **Congratulations** or a preview image, click **Visit**.

**Checkpoint:** Your website opens at an address like `programming-with-brah-emma.vercel.app`, with your photo and the three cards.

---

## Step 4. Set up file storage (Vercel Blob)

This is for course thumbnails and PDF/PPT files. Videos use YouTube, not Blob.

1. In Vercel, open your project and click the **Storage** tab.
2. Click **Create** (or **Create Database**) and choose **Blob**.
3. Name it `brahemma-files`. When asked for access, choose **Public**. You cannot change this later.
4. When it asks which project to connect to, choose your project and connect it to **all environments**. Vercel adds `BLOB_READ_WRITE_TOKEN` for you.
5. Go to **Deployments**, click the three dots next to the latest deployment and choose **Redeploy**.

---

## Step 5. Test everything

Visitors do **not** need an account. Only you (the admin) log in, on a separate page.

1. **Check the database connection first:** open `https://YOUR-SITE.vercel.app/api/health`. You should see `"ok":true,"database":"connected"`. If you see `"ok":false`, see Troubleshooting (it tells you what is wrong).
2. **Log in as admin:** go to `https://YOUR-SITE.vercel.app/admin/login` and use `admin111@gmail.com` and `Admin123`. The admin panel is a separate page from the public website.
3. **Create a course:** fill in the title and description, optionally upload a thumbnail, keep **Show on the website now** ticked, and click **Create course**.
4. **Add a lesson:** click **Lessons** on the course, type a title, paste the link of an **Unlisted** YouTube video, optionally upload a PDF/PPT/Word material, and click **Save lesson**.
5. **Check as a visitor:** open the website in a private/incognito window (or on your phone). Click **Browse course tutorials**, open a course, play a video and download a material. No login is needed.
6. **Phone test:** open the site on your phone. On Android in Chrome, tap **Install**. On iPhone in Safari, tap **Share**, then **Add to Home Screen**.

If you used an older version of the site before, open it once in a private/incognito window, or clear the site data in your browser, so the browser does not keep showing an old copy.

---

## Step 6. Go live properly

### Use your own domain (optional)
1. Buy a domain from a registrar (any you trust).
2. In Vercel: your project → **Settings** → **Domains** → enter your domain → **Add**.
3. Vercel shows DNS records to enter at your registrar. Follow them. It can take from a few minutes to a few hours.

### Change the admin password
`Admin123` is easy to guess. Before sharing the site publicly, ask Claude for a new `create-admin.sql` with a strong password, then run it in the Neon SQL Editor. (There is no change-password page yet.)

### Share the link
Send the web address to your students. They open it, pick a course and start watching. No account is needed. Keep `/admin/login` for yourself.

---

## Updating the website later

- **Change the code:** open the file on GitHub, click the pencil icon, edit it, and click **Commit changes**. Vercel redeploys automatically in a minute or two. To upload replaced files, use **Add file → Upload files**.
- **Change the database layout:** run the new SQL in the Neon SQL Editor, then push the new code.
- **Add courses and lessons:** use the Admin page. No redeploy needed.

---

## Troubleshooting

| Problem | What to check |
|---|---|
| **Build failed on Vercel** | Open the failed deployment and read the red error. Most often `package.json` is not at the top of the repository (see Step 1.3). |
| **"Server error" on Courses or login** | Open `/api/health` on your site. It shows the real cause (for example a wrong database address or password). Then check `DATABASE_URL` and `JWT_SECRET` in Vercel, and **Redeploy** after any change. |
| **"Can't reach database server"** | Re-copy the Neon strings. Remove `&channel_binding=require`. Make sure DATABASE_URL has `-pooler` in the host. |
| **"relation User does not exist"** | The tables were not created. Run `database/neon-database.sql` in the Neon SQL Editor. |
| **Admin login says "Wrong email or password"** | Run `database/create-admin.sql` again in Neon. It resets the password. |
| **Slow first load after a quiet period** | Normal on free plans. The free database can go to sleep and takes a few seconds to wake. |
| **Blank page, or an old version keeps showing** | Open the site in a private/incognito window, or clear the site data in your browser (Chrome: padlock icon → Site settings → Clear data). The app caches itself and an old copy can linger after an update. |
| **Page not found when refreshing a page** | Make sure `vercel.json` was uploaded to GitHub at the top level. |
| **Upload of thumbnail or PDF fails** | Confirm the Blob store is connected (Step 4), you redeployed, you are logged in as admin, and the file is under 100 MB. |
| **YouTube video does not show** | The link must be a YouTube video link. In YouTube Studio, set the video to **Unlisted** or **Public** (not Private), and make sure **Allow embedding** is on. |
| **Install button does not appear** | Open the site with `https://`. On iPhone use Safari and Share → Add to Home Screen. |

---

## Security reminders

- Never share `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET` or `BLOB_READ_WRITE_TOKEN`, and never post them in chats or screenshots.
- If a secret leaks: in Neon reset the database password; in Vercel change `JWT_SECRET` (everyone will be logged out) and redeploy.
- Unlisted YouTube videos and Blob files are hard to guess but not password-protected. Anyone given a link can open it.
- Keep the GitHub repository **Private**.

---

## Quick checklist

- [ ] Project uploaded to GitHub, `package.json` at the top level
- [ ] Neon project created; `database/neon-database.sql` and `database/create-admin.sql` run
- [ ] Pooled and direct connection strings cleaned and saved
- [ ] Vercel project imported; DATABASE_URL, DIRECT_URL, JWT_SECRET added; deployed
- [ ] Blob store created (Public), connected, project redeployed
- [ ] `/api/health` shows connected; logged in at `/admin/login`; course and YouTube lesson tested as a visitor in a private window
- [ ] Admin password changed to a strong one
