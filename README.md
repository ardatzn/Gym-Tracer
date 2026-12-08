# Gym Tracer

[Open the live demo](https://gym-tracer-aii005.arda-arda-tzn23.chatgpt.site/)

A 15-page English-language workout journal for the AII005 Internet Programming group. The site uses HTML, CSS and vanilla JavaScript. No build step or external runtime dependencies are required.

## Run locally

From the repository root, run `python3 -m http.server 8000 --directory dist`. Open http://localhost:8000. Use the same browser and origin between sessions to keep your data.

## Try the class demo

1. Open **Muscle analytics**. The preloaded current week contains five back sets and two chest sets.
2. Open **Muscle map**, choose **Back**, then open **Lat Pulldown**.
3. Choose **Log this exercise**, enter the actual weight and repetitions, mark one set complete, then finish the workout.
4. Open **Muscle breakdown** from the saved workout. The back total is now six. Select Back to see the individual sets.
5. On **Exercise progress**, choose Bench Press to compare best weight or repetitions at a selected weight. Open **Streak calendar** to inspect actual training dates.

The demo starts with a fictional profile and eight weeks of example sessions relative to the visitor’s local date. Data is saved in this browser using localStorage. Everyone opening the shared demo gets a separate log. Profile & goals lets each visitor clear their demo and start fresh.

## Pages for the five-person group

| Area | Pages in dist/ | Behavior |
| --- | --- | --- |
| Overview and profile | index.html, dashboard.html, profile.html | Weekly totals, saved programs, profile and weekly training goal |
| Exercise discovery | map.html, exercises.html, exercise.html | Interactive front/back anatomy, muscle and equipment filtering, movement instructions |
| Program design | programs.html, program.html, builder.html | Browse templates, inspect scheduled days, create or edit a multi-day program |
| Training log | my-programs.html, workout.html, history.html | Start a routine, save completed sets, reopen a finished session |
| Analytics | muscles.html, progress.html, streak.html | Weekly heatmap and individual sets, exercise trends, weekly streak and activity calendar |

Each HTML file contains the navigation and page entry point. Pages share data.js for the exercise catalogue and persistence, shell.js for navigation and personal pages, training.js for workouts and programs, and analytics.js for charts and streak views. Each completed set counts once, toward its exercise’s primary muscle. Streaks count consecutive weeks meeting the target number of distinct training days. An unfinished current week preserves the previous week’s streak until the week ends.

## Publish from GitHub

Keep the dist directory intact. In a public repository, choose **Settings → Pages → Source → GitHub Actions**. The included Pages workflow publishes dist when main is updated, or when manually run from the Actions tab. Only demonstration content and application code belong in the repository. Training data is stored in each visitor’s browser.

The hero artwork and anatomy diagrams were created for this project.
