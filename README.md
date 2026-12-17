# Surya Prabhath Reddy C · Beyond the Code

A portfolio with eight full-screen pages, interactive projects and separate LeetCode and GitHub views. The artwork, icons, fonts, résumé and soundtrack are included.

## Open the portfolio

Extract the whole ZIP before opening it. In VS Code, open the extracted folder, right-click `index.html` and choose **Open with Live Server**. You can also open the file directly in a browser for an offline preview. Use an HTTP server or static host for profile updates and consistent browser storage.

The portable edition has `index.html` next to this file. In the hosted project, site files are inside `dist/`. For GitHub Pages, publish the folder containing `index.html`, keeping `css/`, `js/` and `assets/` alongside it. No build step is required.

## Controls

- Pick a page from the top navigation or the menu. The previous and next buttons and the left and right arrow keys move one page at a time. Each page has its own URL fragment, including `#hero`, `#skills`, `#projects`, `#leetcode`, `#github`, `#education`, `#certificates` and `#contact`. Browser Back and Forward work too.
- Drag the light sculpture or use the arrow keys to rotate it. Click, tap or press **Enter** to change shape.
- Click **Sound off** or press **M** to enable audio for the visit. **Music** and **Effects** in the menu have separate levels. For transition sounds alone, enable Sound and set Music to zero. Audio pauses when the tab is hidden.
- The portfolio follows the browser's reduced motion preference by default. The menu has a motion switch. Recruiter mode turns off music and movement and hides the main decorative artwork.
- Press **Ctrl K** or **Command K** for quick search. Search by page, project or action and select with the arrow keys and Enter. Escape closes a dialog.
- Select any of the six icons on the Skills page to explore the related tools, subjects or interests. **All skills** opens the text list.
- In Projects, step through a bubble sort, match a chest measurement to an illustrative jacket chart, or drag the 3D model. When the model has focus, the arrow keys rotate it. Use **Change geometry** to cycle through three shapes. These are small interactive samples. CodeQuest also links to its source repository.
- In Certificates, select the seal to see the original NPTEL record. **Verify at NPTEL** opens the credential on the issuer's website.
- The contact page draws the S logo from particles. Copying the email address triggers a short animation.

## Selecting GitHub projects

CodeQuest, Fit-Verse 3D and the portfolio have permanent interactive showcases. When you open Projects, the browser also looks for recent public work. **More work** appears only when an additional repository qualifies. GitHub still lists all public repositories.

The filter uses public metadata, README text and file names. It skips forks, templates, archived work, duplicates and common exercises such as the calculator and two-player memory game. The automatic route requires documentation covering the purpose and setup, at least 10 source files and evidence of work in at least three areas. Tests, deployment, storage, client and server code and algorithmic work all count. You can see the criteria and adjust them in `js/showcase.js`.

These rules estimate scope and cannot judge the quality of the implementation. Use GitHub topics to fine-tune the results for additional repositories.

- **portfolio-featured** includes an eligible repository without the documentation and file checks.
- **portfolio-hide** removes it from automatic selection. The exclusions above take priority over featuring a repository.

The browser checks up to three candidates per pass while Projects is open and remembers the review until a new push or default branch change. The browser retries failed reviews after six hours. No background service runs when the site is closed. Public profile refreshes never write to GitHub.

## Profile updates

The social icons open the original profiles. The two buttons in the main navigation open the in-site dashboards. Each dashboard checks for fresh data when opened and approximately every 15 minutes while visible. Use **Refresh** to check sooner. The browser saves successful responses locally, with a timestamp for the fetch. Network delays, provider caching or rate limits can affect updates.

- **GitHub** uses the [public GitHub REST API](https://docs.github.com/en/rest/activity/events) for the account, owner repositories and public activity. The map and list show five repositories at a time, with CODE-QUEST first when public. Hover over a node or focus it with Tab to see the repository details on larger screens. Open a node to visit the repository or the central GitHub icon to visit the profile. Use the list icon to see repository names with their languages. The 30-day strip counts public events from up to 300 recent records in UTC. The full GitHub contribution calendar uses a different metric. Without a successful request, only the configured featured link appears.
- **LeetCode** checks public counts using [Faisal Shohag’s API](https://github.com/faisal-shohag/leetcode_api) and falls back to [Alfa LeetCode API](https://github.com/alfaarghya/alfa-leetcode-api). These are third-party services. The page displays the source it used or identifies saved data. Select a difficulty to see its share of the solved total. The 2026 day badges are part of the supplied portfolio and are maintained separately.
- Requests send the public profile name without account cookies or API tokens. Keep passwords, session cookies and private keys out of client files.

### Changing the LeetCode feed

Update the fallback counts in `js/data.js`. To disable third-party requests, set `LC.provider` to `'manual'` and keep `LC.endpoint` empty. For a custom feed set `LC.endpoint` to a same-origin path or an authorized public JSON URL with browser access. It takes priority over the built-in providers. Supply nonnegative integer counts and the matching username.

```json
{"username":"surya__777","easy":146,"medium":172,"hard":27}
```

## Editing guide

| File | What to edit |
| --- | --- |
| `index.html` | Personal details, profile links, project text, badges, education and contact |
| `css/style.css`, `css/v7.css` | Type, colors, layout, transitions and responsive styles |
| `js/data.js` | Public handles, optional feed, academic year and offline figures |
| `js/sync.js` | Profile requests, validation, cache and refresh intervals |
| `js/profiles.js` | Difficulty chart, repository map, list and paging |
| `js/main.js` | Navigation, keyboard controls, skills, demos and dialogs |
| `js/motion.js` | Full-screen starfield, occasional shooting stars, contact particles and 3D geometry |
| `js/globe.js` | Interactive light sculpture, particles and rotation controls |
| `js/cuts.js` | Particle motion and shapes between pages |
| `js/interactions.js` | Button feedback and highlights |
| `js/showcase.js` | GitHub screening and the additional project viewer |
| `js/sound.js` | Synthesized cues, stereo panning, fades and volume |
| `assets/` | Artwork, soundtrack, résumé, fonts and licenses |

The Skills and Journey pages change from third to fourth year on **1 June 2028 at midnight in India**. Edit `fourthYearFrom` in `js/data.js` to adjust this. Expected graduation remains 2028 in `index.html`.

## Before sharing publicly

The certificate preview in `assets/java.jpg` includes the original photograph and roll number. The verification link also opens the original document. Review those details and the résumé before sharing a public copy.

When updating the résumé, replace both `assets/resume-page-1.jpg` and `assets/Surya-Prabhath-Reddy-C.pdf`. Check the contact information and figures in both before sharing.

The Home canvas draws a changing sculpture of luminous strands. The project artwork is illustrative. The original stereo track is called *Daybreak*. Eight separate transition recordings are included in `assets/audio/`. The design uses DM Sans, DM Mono and Space Grotesk under the bundled SIL Open Font Licenses.
