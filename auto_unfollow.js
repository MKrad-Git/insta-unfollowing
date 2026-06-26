// ============================================================
// Instagram Unfollow Script — DevTools Console
// Instructions:
//   1. Log into Instagram in this tab first
//   2. Paste your CSV content into the `csvData` variable below
//   3. Paste the whole script into the DevTools Console and hit Enter
// CSV format: one URL per line, e.g. https://www.instagram.com/someuser/
// ============================================================

const csvData = `https://www.instagram.com/user1/
https://www.instagram.com/user2/
https://www.instagram.com/user3/`;

// --- Config ---
const MIN_DELAY_MS = 3000;   // min wait between unfollows (ms)
const MAX_DELAY_MS = 8000;   // max wait between unfollows (ms)
const BATCH_SIZE   = 20;     // pause for longer after this many unfollows
const BATCH_PAUSE_MS = 60000; // 1 min cooldown between batches

// --- Helpers ---
const sleep = ms => new Promise(r => setTimeout(r, ms));
const randDelay = () => Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS + 1)) + MIN_DELAY_MS;

function getCsrfToken() {
  const match = document.cookie.match(/csrftoken=([^;]+)/);
  if (!match) throw new Error("csrftoken not found — are you logged in?");
  return match[1];
}

function parseUrls(csv) {
  return csv.split('\n')
    .map(line => line.trim())
    .filter(line => line.includes('instagram.com/'))
    .map(url => {
      const match = url.match(/instagram\.com\/([^/?#]+)/);
      return match ? match[1] : null;
    })
    .filter(Boolean);
}

async function getUserId(username) {
  const res = await fetch(`/api/v1/users/web_profile_info/?username=${username}`, {
    headers: { 'x-ig-app-id': '936619743392459' }
  });
  if (!res.ok) throw new Error(`Profile fetch failed for ${username}: ${res.status}`);
  const data = await res.json();
  return data?.data?.user?.id;
}

async function unfollowById(userId, csrfToken) {
  const res = await fetch(`/api/v1/friendships/destroy/${userId}/`, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      'x-csrftoken': csrfToken,
      'x-ig-app-id': '936619743392459',
      'x-requested-with': 'XMLHttpRequest',
    },
    body: `user_id=${userId}`
  });
  if (!res.ok) throw new Error(`Unfollow failed for userId ${userId}: ${res.status}`);
  return res.json();
}

// --- Main ---
async function runUnfollows() {
  const csrfToken = getCsrfToken();
  const usernames = parseUrls(csvData);
  console.log(`Found ${usernames.length} usernames to unfollow.`);

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < usernames.length; i++) {
    const username = usernames[i];
    try {
      console.log(`[${i + 1}/${usernames.length}] Resolving @${username}...`);
      const userId = await getUserId(username);
      if (!userId) throw new Error("Could not resolve user ID");

      await unfollowById(userId, csrfToken);
      successCount++;
      console.log(`  ✅ Unfollowed @${username} (id: ${userId})`);
    } catch (err) {
      failCount++;
      console.warn(`  ❌ Failed for @${username}: ${err.message}`);
    }

    // Batch cooldown
    if ((i + 1) % BATCH_SIZE === 0 && i + 1 < usernames.length) {
      console.log(`⏸ Batch of ${BATCH_SIZE} done. Cooling down for ${BATCH_PAUSE_MS / 1000}s...`);
      await sleep(BATCH_PAUSE_MS);
    } else {
      const delay = randDelay();
      console.log(`  ⏱ Waiting ${delay}ms...`);
      await sleep(delay);
    }
  }

  console.log(`\n🏁 Done! ✅ ${successCount} unfollowed, ❌ ${failCount} failed.`);
}

runUnfollows();