---
version: 1
slug: "src-app-jsx"
primary_target: "src/App.jsx"
related_targets: ["src/components/Home.jsx"]
---

# NC News front end (all public and member routes)

Scope: whole-app replacement world. Visitor mode: Read (front page, feeds, article, profiles); member tools (dashboard, editor, settings, moderation) are Operate screens inside the same world.

Audience and job: readers find and read a story, then vote, react and discuss; reviewers judge whether this looks deliberately engineered. Proof is the real API content only. Constraints: no invented features or numbers, preserve API contracts and test-relied labels where honest, no code comments, CSP font-src 'self'.

Chosen: the category standard (canon) at full craft. Quality bar sits alongside Reuters, The Guardian, Hacker News and Medium, named in the brief.

## Direction contract

THESIS: A conventional community newspaper, executed with discipline: masthead, section bar, lead story, ranked lists, a calm reading column. It refuses the SaaS landing page (gradient hero, feature cards, pills, glass) that the old build shipped.

OWN-WORLD: White page, near-black ink #121212, one deep navy #0b2c4a for the masthead band and primary actions, link blue #0b4f80, hairline rules #dcdcd8, black 2px section rules. Source Serif 4 for headlines and article body, Source Sans 3 for UI and meta. Square corners (2px max), no shadows except floating menus, no emoji or glyph icons.

STORY: The visitor sees today's front page, understands it is a living community paper filed by members, opens a story, reads it comfortably, then agrees/disagrees, reacts and joins the thread.

FIRST VIEWPORT: Navy masthead with the serif wordmark and date line; white section bar beneath (Latest, Trending, topics, Community; the members directory keeps its existing name, route and test contract rather than being renamed Writers); a 2fr/1fr/1fr grid (the lead headline steps up to 3rem at desktop) with the lead story's image, headline and dek on the left and two columns of smaller image-topped stories; account actions at the masthead's right. Below, a Latest list beside a numbered Most discussed rail (API comment_count order) and a Topics index.

FORM: canon, the category standard; chosen over the rolled direction. seed:a3abd3511cc1c3c7

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
