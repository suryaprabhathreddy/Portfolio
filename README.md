# Surya — Beyond the Code (v4, split files)

```
index.html        page structure
css/style.css     all styles
js/data.js        YOUR DATA: LeetCode counts (LC) and GitHub (GH)
js/main.js        all behaviour: 3D hero, audio, routing, skills, projects, reactor
assets/           résumé page image(s)
```
Run: open the folder in VS Code → install "Live Server" → right-click index.html → Open with Live Server.
Needs internet for Three.js (cdnjs) and Google Fonts.

Update LeetCode: edit `js/data.js`. Update résumé: replace `assets/resume-page-1.jpg` (keep the phone number out of it).
GitHub sync is built in; LeetCode sync is optional (see below).

## V4 data-only update

The original layout, CSS, imagery, typography, hero, navigation, and audio are preserved. Only the existing GitHub/LeetCode data displays and their integration code were changed.

- **GitHub:** no setup or token needed. Open with Live Server (or a static host such as GitHub Pages). `js/sync.js` fetches public user statistics, repositories and recent public events from the official GitHub REST API for `suryaprabhathreddy`. It caches successful data in browser storage and checks for updates every 15 minutes while the page is visible. The repository network retains its six original positions; CodeQuest remains featured if public. The existing activity grid shows returned public events in the last 30 days, not GitHub's full contribution calendar (the events API is limited to 300 recent events and may be delayed). Empty or offline states do not invent data.
- **LeetCode:** original counts (144 easy, 172 medium, 27 hard) are retained until a permitted data feed is configured. The LeetCode terms prohibit scraping, and this project does not call undocumented LeetCode endpoints. In `js/data.js`, set `LC.endpoint` to the URL of a public JSON feed you are authorized to use, or a relative path to an owner-updated JSON file hosted beside the site. The browser must be allowed to fetch the feed (same origin or CORS); never put credentials or secrets in the URL or JavaScript. The feed must return this shape, with actual nonnegative integer counts, `username: "surya__777"`, and optional availability totals and source timestamp:

```json
{"username":"surya__777","easy":144,"medium":172,"hard":27,"avail":{"easy":null,"medium":null,"hard":null}}
```

The numbers above are the original manual counts, not live statistics. A feed maintained by an authorized provider can update the ring automatically; an owner-updated JSON file still requires manual updates to that file. The site fetches the configured feed on opening and every 15 minutes while visible, checks the data and retains the last successful snapshot during errors. Without a feed, edit `LC` as before. No API passwords or session cookies are needed.

Official references: https://docs.github.com/en/rest/activity/events and https://leetcode.com/terms/.
