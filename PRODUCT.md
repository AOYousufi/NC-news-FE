# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary audience today is people evaluating the project: recruiters, interviewers and engineers reading the code and clicking through the live site. They should meet it as a working community publication, not as a project showcase. Inside the product, the users are readers browsing stories by topic, members who vote, react, comment and follow, writers who draft and publish, and moderators who review reports.

## Product Purpose

NC News is a community news and discussion site. Members publish articles filed under topics, readers browse, search and sort them, and the community votes, reacts and discusses in threaded comments. Success: a visitor can find, read and discuss a story without friction, and a reviewer comes away believing a frontend engineer designed and built it deliberately.

## Positioning

Everything is driven by its own API and PostgreSQL data: trending ranks from votes, comments and freshness; recommendations, follows, collections, notifications and moderation all live in the NC News backend rather than in third-party services.

## Operating Context

Public reading needs no account. Signed-in members get a following feed, dashboard, saved articles, named collections, notifications, drafts with local autosave, revision history and profile editing. Moderators get a report queue, analytics and an audit history. The frontend deploys to Netlify and the API to Render; locally the API runs on port 9090.

## Capabilities and Constraints

- React 18, React Router 6, Axios, Tailwind CSS 3, Vite 5. Playwright and axe-core run in CI.
- Backend contracts are fixed. The frontend must not invent features the API does not support.
- Votes are Agree/Disagree (+1/−1). Reactions are Insightful, Useful and Funny, one active per user per article. Authors cannot vote on or react to their own work.
- Article sort keys: `created_at`, `votes`, `comment_count`. Filters: topic, search text, date range. Pagination uses `p` and `limit`.
- Code carries no comments (user instruction, 2026-12-09).

## Brand Commitments

- The name is "NC News"; the wordmark's styling is open.
- The footer keeps "© year Ahmad Ozair Yousufi" plus frontend and backend source links.
- Standing visual preference (chosen 2026-12-09): the category standard for a news publication, at the craft level of Reuters, The Guardian, Hacker News and Medium, without copying any of them.

## Evidence on Hand

Article images, titles and bodies come from the API seed data, which includes lorem-ipsum comments and "[Demo]"-prefixed titles; the UI renders it as-is. There are no real readership numbers, testimonials or press, so none may be fabricated.

## Product Principles

1. Content first: stories, headlines and discussion carry the page; chrome stays quiet.
2. Show only true things: every number on screen comes from the API.
3. Every control maps to a real backend action, and every state (loading, empty, error, disabled, own-content) is designed.
4. Code a reviewer can follow: small, shared components and tokens, with no cleverness for its own sake.

## Accessibility & Inclusion

WCAG 2.2 AA. axe-core serious/critical violations fail CI. Full keyboard operation with visible focus, and reduced-motion respected.
