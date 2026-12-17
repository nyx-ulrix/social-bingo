# Setup tutorial

From an empty Supabase account to both apps running locally. About 15 minutes.

## 1. Create the Supabase project

1. Sign in at [supabase.com](https://supabase.com) and create a project. Any region; pick one close to the event.
2. Open **Project Settings → API** (or **API Keys**) and copy:
   - the **Project URL** (`https://<ref>.supabase.co`)
   - the **anon / publishable** key (safe in the browser)

Do not copy the `service_role` / secret key anywhere in this repo. Nothing here needs it.

## 2. Run the migrations

Open **SQL Editor** in the Supabase dashboard and run each file from [`supabase/migrations/`](../supabase/migrations/) in order, one at a time:

| File | What it does | Run it? |
|---|---|---|
| `001_initial.sql` | `bingo_tiles` + `submissions` tables, RLS, public `submissions` storage bucket, 25 starter prompts | Yes |
| `002_allow_retake.sql` | Policies that let a photo be retaken (safe to re-run) | Yes |
| `003_players.sql` | `players` table, `submissions.player_id`, one photo per tile, `player_scores` view, realtime | Yes |
| `004_replace_prompts.sql` | Swaps the starter prompts for the Cirrus event's 25 prompts (keeps tile ids) | Optional: use your own prompts instead |
| `005_reset_leaderboard.sql` | **Deletes every submission.** Used to reset between rehearsal and the real event | Only to reset |

What each table and policy is: [database.md](database.md).

Check: **Table Editor** should show `players`, `bingo_tiles` (25 rows) and `submissions`, and **Storage** a public `submissions` bucket. **Database → Publications → supabase_realtime** should list `players` and `submissions`.

## 3. Configure the apps

```bash
git clone https://github.com/nyx-ulrix/social-bingo.git
cd social-bingo
npm install
npm install --prefix dashboard
cp .env.example .env
```

Edit `.env`:

```dotenv
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key>
# or, with Supabase's newer keys:
# VITE_SUPABASE_PUBLISHABLE_KEY=<publishable key>
```

Both apps read this one file (the dashboard's Vite config points `envDir` at the repo root).

## 4. Run the player app

```bash
npm run dev
```

Open `http://localhost:5173`, enter a name and a group number, and tap a tile. The camera works on `localhost` without HTTPS. To try it on your phone on the same Wi-Fi, run `npm run dev -- --host` and open the LAN address; phones only allow the camera over HTTPS, so for a real phone test use a deployed preview (see [deployment.md](deployment.md)) or a tunnel such as `cloudflared` / `ngrok`. Without a camera the app falls back to a file picker.

## 5. Create an organizer login

The dashboard uses Supabase Auth. There is no sign-up page on purpose.

1. Supabase → **Authentication → Users → Add user → Create new user**
2. Enter an email and password, tick **Auto confirm user**
3. Repeat for each organizer

## 6. Run the dashboard

```bash
npm run dev:dashboard
```

Open the URL Vite prints, with the `/dashboard/` path (for example `http://localhost:5174/dashboard/`), and sign in with the user from step 5. Take a photo in the player app and watch it appear in the scoreboard and gallery.

## 7. Build for production

```bash
npm run build:all
```

`dist/` now holds the player app with the dashboard in `dist/dashboard/`. Deploy it as described in [deployment.md](deployment.md).
