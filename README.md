# Instagram Unfollow Toolkit

A three-file client-side toolkit for finding and unfollowing accounts that don't follow you back on Instagram — no third-party apps, no OAuth, no API keys. Everything runs directly in your browser's DevTools console and locally on your machine.

---

## How it works (overview)

The workflow has three steps:

1. **`find_followers.js`** — Scrape your followers and following lists from Instagram's UI and export each as a CSV
2. **`check_outputs.py`** — Diff the two CSVs to produce a list of accounts you follow that don't follow you back
3. **`auto_unfollow.js`** — Feed that list back into Instagram's internal API to unfollow them automatically

---

## Prerequisites

- A modern browser (Chrome recommended)
- Python 3 with `pandas` installed (`pip install pandas`) for the diff step
- You must be logged into Instagram in the same browser tab you run the scripts in

---

## Step 1 — Scrape your following and followers lists (`find_followers.js`)

This script runs in your browser console while Instagram's followers/following modal is open. It watches the DOM every second and collects every username and profile URL it sees as you scroll.

### How to run

1. Go to your Instagram profile page
2. Click either **Following** or **Followers** to open the modal
3. Open DevTools (`F12` or `Cmd+Option+I`) and go to the **Console** tab
4. Paste the full contents of `find_followers.js` and press **Enter**
5. Scroll through the list — the script will log each new user it finds
6. When you've scrolled to the bottom, type `stopScraping()` in the console and press **Enter**
7. A CSV file will automatically download

Repeat this process once for your **following** list and once for your **followers** list. You'll end up with two CSVs.

### ⚠️ Important caveat — Instagram lazy-loads the following list

Instagram doesn't load your entire following list into the DOM at once. It loads users in batches as you scroll, and there's a limit to how many it will show in a single session of the modal. **You may not get your full following list in one scroll-through.**

If you hit the limit before reaching the bottom, just:

1. Close the following modal
2. Reopen it (click **Following** again)
3. Paste and run the script again
4. Scroll through the new batch

The script uses a `Map` keyed by username, so **it will never double-count** users you already scraped in a previous run. Keep repeating until the total count logged matches your following number shown on your profile.

This limitation only applies to the **following** list. The **followers** list typically loads without this restriction, so a single run is usually sufficient.

---

## Step 2 — Find accounts that don't follow you back (`check_outputs.py`)

This script takes your two CSVs and outputs a third CSV containing only the accounts in your following list that are not in your followers list — i.e., people who don't follow you back.

### How to run

```bash
python check_outputs.py following.csv followers.csv -o non_followers.csv
```

**Arguments:**

| Argument          | Description                                                     |
| ----------------- | --------------------------------------------------------------- |
| `first`           | Your following CSV (the base to check against)                  |
| `second`          | Your followers CSV (the list to compare)                        |
| `-o` / `--output` | Output filename (defaults to a timestamped filename if omitted) |

### What it does

- Loads both CSVs and finds the `URL` column in each (case-insensitive)
- Normalizes all URLs (strips whitespace, lowercases) before comparing so minor formatting differences don't cause false positives
- Outputs only the rows from your following CSV whose URLs don't appear in your followers CSV

The output file will have the same columns as your following CSV, just filtered down to non-followers only.

---

## Step 3 — Unfollow automatically (`auto_unfollow.js`)

This script reads a list of Instagram profile URLs, resolves each one to an internal user ID via Instagram's private API, then sends an unfollow request for each — with randomized delays and batch cooldowns to stay under the radar.

### How to run

1. Open `auto_unfollow.js` in a text editor
2. Paste your list of profile URLs into the `csvData` variable at the top:

```js
const csvData = `https://www.instagram.com/someuser/
https://www.instagram.com/anotheruser/
https://www.instagram.com/thirduser/`;
```

3. Make sure you're logged into Instagram in the same tab
4. Open DevTools Console, paste the whole script, and press **Enter**
5. Watch the console — it will log each unfollow attempt with success/failure status

### Configurable options

| Variable         | Default | Description                                  |
| ---------------- | ------- | -------------------------------------------- |
| `MIN_DELAY_MS`   | `3000`  | Minimum wait between unfollows (ms)          |
| `MAX_DELAY_MS`   | `8000`  | Maximum wait between unfollows (ms)          |
| `BATCH_SIZE`     | `20`    | Number of unfollows before a longer cooldown |
| `BATCH_PAUSE_MS` | `60000` | Duration of the batch cooldown (ms)          |

Don't set delays too aggressively low — Instagram's rate limiting will kick in and start failing requests.

---

## Planned improvements

The current workflow requires three separate files and a manual CSV editing step. The goal is to consolidate this into a two-file solution:

- **File 1 (combined JS):** Merge `find_followers.js` and `check_outputs.py` into a single browser console script that scrapes both lists, diffs them internally, and outputs one CSV of non-followers — no Python required
- **File 2 (`auto_unfollow.js`):** Before running, open the output CSV and manually remove any accounts you want to keep following (celebrities, brands, public figures, etc.), then paste the remaining URLs into the script as usual

This would eliminate the Python dependency and reduce the workflow to: scrape → review → unfollow.

---

## Disclaimer

This toolkit uses Instagram's internal (private) API endpoints, the same ones the official web app calls. Instagram does not officially support or endorse this kind of automation. Use it at your own risk — aggressive use can result in your account being rate-limited or actioned. The built-in delays and batch cooldowns are there to mitigate this.
