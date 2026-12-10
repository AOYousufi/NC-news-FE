---
name: NC News
description: A community newspaper on its own API, with a navy masthead, serif headlines and hairline rules.
colors:
  paper: "#ffffff"
  shade: "#f4f4f1"
  ink: "#121212"
  ink-soft: "#3b3b3b"
  ink-muted: "#5e5e5e"
  rule: "#dcdcd8"
  rule-strong: "#8c8c87"
  brand: "#0b2c4a"
  brand-hover: "#163f66"
  brand-tint: "#e8eef4"
  link: "#0b4f80"
  agree: "#1d6b3a"
  agree-tint: "#e6f1ea"
  agree-ink: "#14502b"
  disagree: "#a3262a"
  disagree-hover: "#861d21"
  disagree-tint: "#f8e8e8"
  disagree-ink: "#7a1c1f"
typography:
  display:
    fontFamily: "\"Source Serif 4\", Georgia, \"Times New Roman\", serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1.08
  headline:
    fontFamily: "\"Source Serif 4\", Georgia, \"Times New Roman\", serif"
    fontSize: "2.75rem"
    fontWeight: 700
    lineHeight: 1.1
  title:
    fontFamily: "\"Source Serif 4\", Georgia, \"Times New Roman\", serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
  story:
    fontFamily: "\"Source Serif 4\", Georgia, \"Times New Roman\", serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.375
  reading:
    fontFamily: "\"Source Serif 4\", Georgia, \"Times New Roman\", serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.7
  body:
    fontFamily: "\"Source Sans 3\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "\"Source Sans 3\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.25
  meta:
    fontFamily: "\"Source Sans 3\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: "1.25rem"
  wordmark:
    fontFamily: "\"Source Serif 4\", Georgia, \"Times New Roman\", serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1
  badge:
    fontFamily: "\"Source Sans 3\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: "1.125rem"
rounded:
  DEFAULT: "2px"
spacing:
  gutter-sm: "16px"
  gutter-md: "24px"
  gutter-lg: "32px"
  column-gap: "48px"
  page-max: "76rem"
  measure: "68ch"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.DEFAULT}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.brand-hover}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.DEFAULT}"
    padding: "0 16px"
    height: "40px"
  button-quiet:
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.DEFAULT}"
    padding: "0 16px"
    height: "40px"
  button-quiet-hover:
    backgroundColor: "{colors.shade}"
    textColor: "{colors.ink}"
  button-small:
    padding: "0 12px"
    height: "32px"
    typography: "{typography.meta}"
  toggle:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.DEFAULT}"
    padding: "0 12px"
    height: "32px"
  toggle-pressed:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.paper}"
  vote-agree-pressed:
    backgroundColor: "{colors.agree}"
    textColor: "{colors.paper}"
  vote-disagree-pressed:
    backgroundColor: "{colors.disagree}"
    textColor: "{colors.paper}"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.DEFAULT}"
    padding: "10px 12px"
  masthead:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.paper}"
    height: "64px"
  section-bar:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
---

# Design System: NC News

## Overview

**Creative North Star: "The Community Paper of Record"**

NC News looks like a conventional newspaper on purpose: a navy masthead with a serif wordmark and the date, a white section bar, a lead story with two columns of smaller stories, ranked lists, and a calm reading column. The site's content is articles, topics, votes and threaded comments, which is what a newspaper is built to present. A familiar newspaper structure makes it credible to a reader within seconds. The quality bar is the craft level of Reuters, The Guardian, Hacker News and Medium (chosen in PRODUCT.md). They set how carefully type, rules and spacing are handled. None of them is copied: the palette, wordmark and layout belong to NC News.

The redesign replaced an earlier indigo SaaS look (gradient hero, feature cards, pills, glass). That look suggested a product landing page, not a publication. The new system is quiet: white paper, near-black ink, one navy, and structure built from lines instead of boxes. Content carries the page and the interface stays out of its way.

Density is newspaper density: many headlines per screen, separated by hairline rules rather than padding inside cards. Member tools (dashboard, editor, settings, moderation) use the same type, rules and controls as the public pages, so the site feels like one publication.

**Key Characteristics:**
- Navy masthead band, white section bar, white page.
- Source Serif 4 for headlines and reading; Source Sans 3 for interface and metadata.
- Hairline rules and 2px black section rules instead of cards and shadows.
- Square corners (2px at most).
- Colour carries meaning: navy for brand and primary action, blue for links, green and red only for pressed votes.
- A small set of drawn SVG icons; no emoji or glyph icons.

## Colors

A near-monochrome newspaper palette with one navy accent and two state colours.

### Primary
- **Masthead Navy** (brand): the masthead band, primary buttons, the pressed state of toggles, the active section underline, checkbox accents and initial-letter avatars (navy text on Navy Tint). Hover darkens to **Hover Navy** (brand-hover). **Navy Tint** (brand-tint) is the pale wash behind unread notifications and initial avatars.
- **Link Blue** (link): inline links, topic names in meta lines and breadcrumbs, input focus borders and the default focus outline. It is a separate colour from navy so a link never looks like a button.

### Secondary
- **Agree Green** (agree) with **Agree Tint** (agree-tint): pressed Agree votes (solid on articles, tinted on comments) and success notices. **Agree Ink** (agree-ink) is the darker green for text on Agree Tint.
- **Disagree Red** (disagree) with **Disagree Tint** (disagree-tint): pressed Disagree votes, the danger button and error notices. **Disagree Hover** (disagree-hover) is the danger button's hover, and **Disagree Ink** (disagree-ink) is the darker red for text on Disagree Tint.

### Neutral
- **Paper** (paper): the page background, fields and secondary buttons.
- **Shade** (shade): the footer, the "Join the discussion" panel, image placeholders, skeleton bars, disabled fields and quiet-button hover.
- **Ink** (ink): headlines, body text, the 2px section rules.
- **Soft Ink** (ink-soft): deks, descriptions, inactive section-bar links.
- **Muted Ink** (ink-muted): meta lines, hints, placeholders, rank numbers. 6.48:1 on Paper and 5.88:1 on Shade, so it passes AA for small text.
- **Hairline** (rule): the 1px dividers between stories, list rows and page headers.
- **Strong Rule** (rule-strong): borders on fields, secondary buttons and toggles. 3.38:1 on Paper, which meets the 3:1 AA minimum for interface component boundaries.

### Named Rules
**The One Navy Rule.** Navy has two jobs: the brand (the masthead, plus small identity marks such as initial avatars and the unread dot) and the primary action (primary buttons, pressed toggles, the active-section underline). If navy is everywhere it stops meaning "this is the brand" or "this is the main thing to do", so section titles, headlines and links never use it.

**The Pressed-Only Colour Rule.** Agree and Disagree are neutral bordered buttons at rest. Green and red appear only when the vote is pressed (hover only tints the border). A page full of red and green buttons would make every article look like an argument.

**The AA Token Rule.** Every text token passes WCAG AA on its background: Ink 18.73:1, Soft Ink 11.2:1, Link Blue 8.59:1 and Muted Ink 6.48:1 on Paper; white on Navy 14.25:1, on Agree Green 6.53:1, on Disagree Red 7.32:1. A new text colour must be checked the same way before it ships.

## Typography

**Headline and Reading Font:** Source Serif 4 (with Georgia, Times New Roman, serif)
**Interface Font:** Source Sans 3 (with ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif)

**Character:** Source Serif 4 gives headlines and long reading the authority of print. Source Sans 3 is from the same Adobe family and keeps buttons, labels and meta compact and neutral. The split tells readers what is content (serif) and what is interface (sans).

Both fonts are self-hosted as variable woff2 files (weights 400 to 700, `font-display: swap`) in `src/assets/fonts`. This is required, not a preference: the Content Security Policy in `public/_headers` sets `font-src 'self' data:`, so Google Fonts or any other CDN would be blocked. In `tailwind.config.js` the family names are written with inner quotes (`'"Source Serif 4"'`). An unquoted font name whose last word starts with a digit is invalid CSS, so the browser would drop the declaration and silently fall back.

### Hierarchy
- **Display** (serif 700, 1.875rem, 2.25rem from sm, 3rem from lg, line-height 1.08 at lg): the lead story headline on the front page only.
- **Headline** (serif 700, 1.875rem, 2.75rem from sm, line-height 1.1): the article page h1. Page headers for other routes use serif 700 at 1.875rem / 2.25rem.
- **Title** (serif 700, 1.25rem, tight): section titles above a 2px rule ("Top stories", "Latest", "Most discussed", "Topics", "Your response").
- **Story** (serif 600, 1.125rem, 1.25rem from sm, line-height 1.375): headlines in story lists and secondary front-page stories. Rank numbers beside them are serif 700 at 1.5rem in Muted Ink with tabular figures.
- **Reading** (serif 400, 1.1875rem, line-height 1.7, max 68ch): article bodies. The lead dek uses serif 1.125rem in Soft Ink.
- **Body** (sans 400, 1rem): interface text, form fields, descriptions.
- **Label** (sans 600, 0.875rem): buttons, form labels, section-bar links, tabs.
- **Meta** (sans 400, 0.8125rem / 1.25rem, Muted Ink): bylines, dates, counts, breadcrumbs.
- **Wordmark** (serif 700, 1.75rem, line-height 1): "NC News" in the masthead only.
- **Badge** (sans 700, 11px): the unread count on the notifications bell only.

### Named Rules
**The Serif-Is-Content Rule.** If a reader reads it as part of the news (a headline, a dek, an article body, an empty-state title), it is serif. If they operate it or scan it as data (a button, a label, a date, a count), it is sans.

**The No-Kicker Rule.** There are no uppercase tracked labels above headlines. Context comes from the breadcrumb and the meta line, which sit in normal sentence case.

## Layout

The page is a centred column (max 76rem) with side padding of 16px, 24px from `sm` and 32px from `lg`. Reading text is capped at 68ch.

- **Front page:** a 2fr / 1fr / 1fr grid at `lg` (the lead story with its 3:2 image, headline and dek, then two columns of image-topped secondary stories). It becomes two columns at `md` with the lead spanning both, and one column on mobile, where the secondary images are hidden. Below: a 2fr / 1fr split with the Latest list on the left and the numbered Most discussed rail plus a Topics index on the right, 48px apart.
- **Article page:** the article (max 48rem) beside an 18rem side column at `lg`, 48px apart; one column below `lg`.
- **Story rows:** headline and meta on the left, a 3:2 thumbnail on the right (96 × 64px, 144 × 96px from `sm`), rows split by hairlines with 20px vertical padding.
- **Rhythm:** a 4px Tailwind scale. Recurring steps are 8px inside meta lines, 16px to 24px between related items, 48px between columns and 56px between front-page bands.

### Named Rules
**The Bound Separator Rule.** In a meta line, each middle-dot separator is inside the same non-wrapping span as the item that follows it. A dot can therefore never end a line on its own. On mobile, meta lines that carry more than two items break into two lines at a set point (the topic and byline on one line, the date and counts on the next), and the dot at the start of the second line is hidden.

## Elevation & Depth

The system is flat. Depth and grouping come from rules and the Shade tone, not from shadows. The only shadow belongs to things that float above the page: the account menu and other popovers.

### Shadow Vocabulary
- **Menu** (`box-shadow: 0 6px 20px rgba(18, 18, 18, 0.14)`): popovers and the account menu, which sit over content and need to read as lifted.

### Named Rules
**The Rules-Not-Cards Rule.** Stories are separated by 1px Hairline rules and sections are opened by a 2px Ink rule above a serif title. Nothing that sits in the page flow gets a card, border box or shadow. This is how newspapers group content, and it keeps a dense page readable without visual noise.

## Shapes

Corners are square: the only radius is 2px (the Tailwind default `rounded` is redefined to 2px). It applies to buttons, fields, notices, popovers and skeleton bars, and is there only to soften pixel edges. Images have no radius. The exceptions are deliberate and limited to things that are round by convention: avatars are circles, and so are the unread-count badge on the bell and the unread dot in notifications.

**The 2px Ceiling Rule.** No component radius goes above 2px. Larger radii and pill shapes were part of the discarded SaaS look.

## Components

### Buttons
Plain, firm and rectangular.
- **Shape:** 2px corners, 40px minimum height, 16px horizontal padding, sans 600 at 0.875rem. The small size is 32px high with 12px padding and meta-size text.
- **Primary:** Masthead Navy with white text; hover goes to Hover Navy. Used once per area for the main action.
- **Secondary:** Paper with a Strong Rule border and Ink text; hover darkens the border to Ink.
- **Quiet:** no border or fill, Soft Ink text; hover fills with Shade.
- **Danger:** Disagree Red with white text, for destructive confirmations; hover goes to Disagree Hover.
- **On the masthead:** "Sign up" is white with navy text; "Log in" and "Write" are white text on navy with a 10% white hover wash.
- **Disabled:** 50% opacity and a not-allowed cursor.

### Toggles and votes
- **Toggle:** a small secondary button that, when `aria-pressed="true"`, turns solid navy with white text. Used for Save, Follow and the three reactions.
- **Article votes:** Agree and Disagree are neutral bordered buttons. Pressed Agree is solid Agree Green and pressed Disagree is solid Disagree Red, both with white text.
- **Comment votes:** quiet buttons that take the Agree or Disagree tint and text colour only when pressed.

**The Stable Label Rule.** A toggle's pressed state is exposed through `aria-pressed`, and its label does not change. Screen readers then announce "Agree, toggle button, pressed" rather than a label that changes meaning. Agree, Disagree and the reaction buttons (Insightful, Useful, Funny, each with its count) follow this rule. The Save, Follow, Follow topic and editor Preview buttons currently change their text as well as setting `aria-pressed` (for example "Save" to "Saved"); they do not yet follow this rule and should not be copied.

### Inputs / Fields
- **Style:** Paper background, 1px Strong Rule border, 2px corners, 10px × 12px padding, sans 1rem Ink text, Muted Ink placeholder.
- **Focus:** the border turns Link Blue and the global 2px focus outline appears.
- **Disabled:** Shade background and a not-allowed cursor.
- **Labels and hints:** labels are sans 600 0.875rem Ink above the field; hints are 0.875rem Muted Ink.

### Notices
Inline messages with 2px corners and a 1px border. Errors use Disagree Tint with a 40% Disagree border, Disagree Ink text and `role="alert"`. Success uses Agree Tint with a 40% Agree border, Agree Ink text and `role="status"`. The article delete confirmation uses the same error colours.

### Navigation
- **Masthead:** a 64px navy band. The serif wordmark "NC News" (700, 1.75rem) sits on the left with the long-form date in 75% white from `lg`. Account actions sit on the right: Write, the notifications bell with an unread count, and the account menu (avatar, username, chevron). Below `md` the right side collapses to the bell and a menu button that opens a full-width panel.
- **Section bar:** a white bar with a bottom hairline listing Latest, Trending, Following (signed in only), each topic from the API, and Community. Links are sans 600 0.875rem in Soft Ink with a 2px transparent bottom border; the active section is Ink with a 2px navy underline. On narrow screens the bar scrolls sideways and its right edge fades to show there is more.
- **Tabs:** sans 600 0.875rem in Muted Ink; the selected tab is Ink with a 2px Ink underline. `TabList` implements the ARIA tabs pattern: `role="tablist"`, `aria-selected`, roving `tabIndex`, and Left and Right arrow keys that move and wrap.
- **Breadcrumb:** on the article page a meta-size breadcrumb ("Articles / Topic", topic in Link Blue) sits above the headline. It does the job a kicker would do and is also a working way back to the topic.

### Section title
A 2px Ink rule across the column, 8px of space, then a serif 700 1.25rem title. Optional actions (such as "All stories") sit on the same baseline on the right.

### Story list row
A serif story headline (underlined on hover), a meta line below (topic in Link Blue, byline, date, votes, comments, joined by bound middle dots), an optional thumbnail on the right and a hairline under the row. Ranked lists put a serif rank number in Muted Ink before the headline.

### Empty state
An open block between two hairlines (top and bottom) with 32px vertical padding: a serif 600 1.125rem title, an optional Soft Ink explanation capped at 68ch and optional action buttons. It is not a card or an illustration.

### Loading skeleton
Shade-coloured bars with 2px corners shaped like a story row (two headline-length bars and a short meta bar), separated by hairlines and pulsing with `animate-pulse`. Four rows for a page, two for a compact area. The container has `role="status"` and `aria-live="polite"` with a screen-reader-only "Loading…" text, and the bars are `aria-hidden`. The reduced-motion rule in `index.css` stops the pulse.

### Icons
A single `Icon` component draws a small set of 24 × 24 SVG line icons with a 1.75 stroke and round caps: bell, menu, close, bookmark (with a filled variant for saved), chevron down, left and right arrows, and pen. They inherit `currentColor` and are always `aria-hidden`; the button or link around them carries the accessible name.

### Avatars
Circular images with a hairline border, or a navy serif initial on Navy Tint when there is no image or it fails to load. When an avatar sits inside a link or button that already names the person, it is rendered as `decorative` (empty alt, `aria-hidden`), so the name is not read twice.

### Accessibility foundations
- **Focus:** every focusable element shows a 2px solid outline with a 2px offset in Link Blue. Inside the navy masthead (the `.on-dark` scope) the outline is white so it stays visible.
- **Skip link:** "Skip to content" is the first focusable element. It is visually hidden until focused and jumps to `<main id="main-content">`.
- **Reduced motion:** smooth scrolling, animations and transitions are switched off under `prefers-reduced-motion: reduce`.

## Do's and Don'ts

### Do:
- **Do** use the colour tokens through Tailwind (`bg-brand`, `text-ink-muted`, `border-rule`) rather than new hex values.
- **Do** open a new section with the section title (2px Ink rule and serif title) and separate items with 1px Hairline rules.
- **Do** keep headlines, deks and article text in Source Serif 4 and all interface text in Source Sans 3.
- **Do** use `MetaLine` for any line of metadata so separators stay bound to the next item.
- **Do** use `aria-pressed` for toggles and keep vote and reaction labels the same in both states.
- **Do** use `EmptyState`, `Loading`, `Notice`, `PageHeader` and `TabList` instead of building one-off versions.
- **Do** add new icons as SVG paths in `Icon.jsx`, drawn on the same 24 × 24 grid with a 1.75 stroke.
- **Do** check any new text colour for 4.5:1 contrast (3:1 for large text and control borders).

### Don't:
- **Don't** use navy for headlines, section titles, links or decoration; keep it for the brand and primary actions.
- **Don't** wrap stories or sections in cards, and don't add shadows outside floating menus.
- **Don't** use a radius above 2px or pill shapes, except for avatars and unread indicators.
- **Don't** show green or red on a vote button that is not pressed.
- **Don't** use emoji, Unicode symbols or icon fonts as icons.
- **Don't** put uppercase tracked kickers or eyebrows above headlines; use the breadcrumb or meta line.
- **Don't** load fonts from a CDN; the CSP blocks it. Add woff2 files to `src/assets/fonts` and quote the family name in `tailwind.config.js`.
- **Don't** bring back gradient heroes, feature cards, pills or glass effects from the old build.
