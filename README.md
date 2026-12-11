# SURYA — BEYOND THE CODE

### An Interactive Cinematic Developer Portfolio

A personal portfolio that combines software engineering, problem-solving, interactive graphics, cinematic sound design and creative technology.

[GitHub](https://github.com/suryaprabhathreddy) · [LinkedIn](https://www.linkedin.com/in/surya-c-6764213a3) · [LeetCode](https://leetcode.com/u/surya__777/)

---

## Overview

Beyond the Code is my personal developer portfolio, designed as an immersive, page-by-page cinematic experience rather than a conventional scrolling website.

It showcases my technical skills, academic journey, projects, coding achievements and creative interests through interactive graphics, advanced animations, data visualization and sound design.

I am a third-year Computer Science and Engineering student at SRM University, graduating in 2028, with interests in full-stack development, data structures, algorithms and competitive programming.

---

## Key Features

- Cinematic introduction and animated page transitions.
- Interactive WebGL-powered 3D graphics.
- Original space-inspired ambient background audio.
- Cinematic hover, click and navigation sound effects.
- Interactive technology constellation.
- Dedicated project showcases.
- Interactive bubble sort algorithm visualizer.
- LeetCode Algorithm Reactor with difficulty-wise statistics.
- GitHub Engineering Nexus with automatic public-data synchronization.
- Interactive academic timeline.
- Certification and achievement gallery.
- Recruiter Mode with reduced animations.
- Command palette using Ctrl + K or Cmd + K.
- Responsive layouts and reduced-motion support.
- Résumé viewer and professional contact links.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Semantic structure and content |
| CSS3 | Styling, animations and responsive design |
| JavaScript (ES6+) | Application logic and interactions |
| Three.js | Interactive 3D graphics |
| WebGL | Hardware-accelerated rendering |
| SVG | Interactive data visualizations |
| Web Audio API | Procedural sound effects and ambience |
| GitHub REST API | Dynamic GitHub statistics |
| Fetch API | External data integration |
| LocalStorage | Data caching and browser storage |

The project uses a lightweight, framework-free frontend architecture without requiring a database or complex backend.

---

## Featured Projects

### 01 — CodeQuest

**Interactive Computer Science Learning Platform**

An educational platform designed to simplify programming and computer science concepts through interactive learning experiences.

Features include:

- Structured programming learning paths.
- Data Structures and Algorithms.
- Interactive algorithm visualizations.
- Practical coding examples.
- Concept explanations.
- Interactive quizzes.

**Technology Stack:** React.js, JavaScript, HTML, CSS, Vite.

[View Repository](https://github.com/suryaprabhathreddy/CODE-QUEST)

### 02 — Fit-Verse 3D

**Virtual Clothing Try-On Platform**

Status: In Development

A virtual fitting platform exploring personalized 3D avatars and measurement-based clothing recommendations to help users make better online shopping decisions.

The prototype and planned features include:

- Personalized 3D avatars.
- Customizable body measurements.
- Interactive avatar rotation.
- Multiple saved avatars.
- OCR-based size chart extraction.
- Measurement-based clothing fit recommendations.

**Reported Technology Stack:** Python, JavaScript, HTML, CSS, WebGL, SQLite.

### 03 — Beyond the Code

**Cinematic Developer Portfolio**

An interactive frontend project demonstrating the combination of software development, creative design, graphics, sound engineering and data visualization.

---

## Algorithm Reactor — LeetCode

The Algorithm Reactor presents my problem-solving journey through an interactive circular visualization.

Features:

- Total problems solved.
- Easy, Medium and Hard difficulty breakdown.
- Animated difficulty distribution rings.
- Completion progress visualization.
- LeetCode achievement badges.
- Optional automatic data synchronization.

**Username:** surya__777

[View LeetCode Profile](https://leetcode.com/u/surya__777/)

Automatic synchronization requires a configured and authorized data provider. Until connected, the dashboard uses owner-provided statistics rather than fabricated live data.

### Optional LeetCode Integration

To configure automatic synchronization:

1. Open `js/data.js`.
2. Set `LC.endpoint` to an authorized JSON data feed.
3. Ensure the endpoint supports requests from the website's origin.
4. Provide the data in the following format:

```json
{
  "username": "surya__777",
  "easy": 144,
  "medium": 172,
  "hard": 27,
  "avail": {
    "easy": null,
    "medium": null,
    "hard": null
  }
}
```

The values above represent the existing manual statistics, not verified current counts.

The synchronization service validates responses, caches successful data and checks for updates every 15 minutes while the website is visible.

---

## Engineering Nexus — GitHub

The Engineering Nexus connects directly to the official GitHub REST API to display public development activity.

Features:

- Public repository count.
- Followers and following.
- Repository stars and forks.
- Interactive repository network.
- Recent public development activity.
- Activity visualization.
- Automatic synchronization every 15 minutes.
- Cached data during temporary connection failures.
- API rate-limit and error handling.

**Username:** suryaprabhathreddy

[View GitHub Profile](https://github.com/suryaprabhathreddy)

The current public-data integration does not require a GitHub access token.

The activity visualization represents recent public events returned by GitHub's Events API, rather than the complete contribution calendar or commit history.

---

## Cinematic Audio Experience

The portfolio includes an original procedural sound system built using the Web Audio API.

Audio features include:

- Peaceful space-inspired background ambience.
- Cinematic introduction effects.
- Navigation transition sounds.
- Interactive hover feedback.
- Button click effects.
- Dashboard interaction sounds.
- Audio controls.

Audio is disabled by default and can be enabled through the website's audio controls.

---

## Recruiter Mode

Recruiter Mode provides a simplified browsing experience focused on professional information.

It reduces visual distractions and mutes audio while preserving access to:

- Technical skills.
- Featured projects.
- Education.
- Certifications.
- Coding statistics.
- Résumé.
- Contact information.

---

## Project Structure

```text
surya-portfolio/
│
├── index.html
├── README.md
│
├── assets/
│   └── resume-page-1.jpg
│
├── css/
│   └── style.css
│
└── js/
    ├── data.js
    ├── main.js
    └── sync.js
```

| File | Description |
|---|---|
| index.html | Portfolio structure and content |
| style.css | Styling, animations and responsiveness |
| data.js | Coding profile configuration |
| main.js | Website interactions, graphics and audio |
| sync.js | API integration, caching and synchronization |

---

## Getting Started

### Clone the Repository

```bash
git clone https://github.com/suryaprabhathreddy/Portfolio.git
```

### Open the Project

```bash
cd Portfolio
code .
```

### Run Locally

1. Open the project in Visual Studio Code.
2. Install the Live Server extension.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

Alternatively, run a local Python server:

```bash
python -m http.server 8000
```

Open the following address in your browser:

```text
http://localhost:8000
```

No npm installation or build step is required.

Internet access is required for external libraries, fonts and API synchronization.

---

## Deployment

The portfolio supports static website deployment through platforms such as GitHub Pages.

### GitHub Pages

1. Push the project to GitHub.
2. Open repository Settings.
3. Navigate to Pages.
4. Select Deploy from a branch.
5. Select the main branch.
6. Select the root directory.
7. Save the configuration.

---

## Current Limitations

- GitHub synchronization depends on network availability and public API rate limits.
- Live GitHub requests were not verified in the restricted build environment.
- Automatic LeetCode synchronization requires an authorized data provider.
- Fit-Verse 3D is currently under development.
- WebGL rendering quality may vary depending on device capabilities.

---

## About Me

**Surya Prabhath Reddy C**

Computer Science and Engineering Student  
SRM University  
Expected Graduation: 2028

Interests:

- Full-Stack Development
- Data Structures and Algorithms
- Competitive Programming
- Frontend Engineering
- Creative Technology
- Video Editing
- 3D Modelling
- Visual Effects
- Motion Graphics

---

## Connect With Me

- [LinkedIn](https://www.linkedin.com/in/surya-c-6764213a3)
- [GitHub](https://github.com/suryaprabhathreddy)
- [LeetCode](https://leetcode.com/u/surya__777/)
- [Email](mailto:suryaprabhathreddy2007@gmail.com)

---

### Beyond the Code — Where Engineering Meets Creativity.

Designed and developed by Surya Prabhath Reddy C.