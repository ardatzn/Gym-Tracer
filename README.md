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

## Team responsibilities

Each student owns three pages for the final project. The existing demo is the starting point. Each owner develops and tests their pages and prepares to explain the HTML and the JavaScript behind any of the three. The demonstrations below are acceptance checks.

| Owner | Pages in `dist/` | Code responsibility | Demonstration |
| --- | --- | --- | --- |
| **Arda** | `muscles.html`, `progress.html`, `streak.html` | Turn completed sets into weekly muscle totals, exercise trends and streaks. Own `analytics.js` and the streak calculation in `data.js`. | Add one completed back set to the demo and show the total moving from five to six. Open the set behind the new tile and explain why two sessions on one day count as one training day. |
| **Ahmet** | `my-programs.html`, `workout.html`, `history.html` | Own session selection, per-set entry, draft recovery and workout history in `training.js`. | Start a saved program, enter two sets with different reps, reload during the session, then finish it. Reopen the history entry and show both sets. |
| **Assel** | `map.html`, `exercises.html`, `exercise.html` | Own the front/back muscle map, exercise filters and movement detail in `training.js`, plus exercise descriptions in `data.js`. | Select Back on the map, filter the library by cable equipment and open Lat Pulldown. Show how its exercise ID carries through to the workout form. |
| **Civan** | `programs.html`, `program.html`, `builder.html` | Own the template library, day-by-day program detail and custom builder in `training.js`, plus templates in `data.js`. | Copy a template, change a movement and its set target, then save. Show the edited copy in My Programs and the original template in the library. |
| **Judith** | `index.html`, `dashboard.html`, `profile.html` | Own the weekly overview, personal dashboard and profile form in `shell.js`, plus shared navigation and responsive layout in `style.css`. | Change the display name and weekly goal, reload, and show both on the dashboard. Open recent history from the dashboard and use the navigation on a phone-sized screen. |

For a group walkthrough, Judith opens the dashboard, Assel finds an exercise, Civan builds the program, Ahmet logs the workout, and Arda shows how that entry changes the charts. When editing a shared JavaScript file, keep changes focused on the functions for your own pages.

Each HTML file contains the navigation and page entry point. Pages share data.js for the exercise catalogue and persistence, shell.js for navigation and personal pages, training.js for workouts and programs, and analytics.js for charts and streak views. Each completed set counts once, toward its exercise’s primary muscle. Streaks count consecutive weeks meeting the target number of distinct training days. An unfinished current week preserves the previous week’s streak until the week ends.

## Publish from GitHub

Keep the dist directory intact. In a public repository, choose **Settings → Pages → Source → GitHub Actions**. The included Pages workflow publishes dist when main is updated, or when manually run from the Actions tab. Only demonstration content and application code belong in the repository. Training data is stored in each visitor’s browser.

The hero artwork and anatomy diagrams were created for this project.
