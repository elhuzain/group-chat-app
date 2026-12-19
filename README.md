# Usuals: Product Challenge

Build a real-time messaging app for clubs of friends, with channels, threads, reactions, photos, presence and the next meet-up pinned to every channel. Where your club talks between meet-ups.

![Preview of Usuals](./preview.jpg)

*This is a design concept image, not the intended design. There's no Figma file: `DESIGN.md` gives you a design system, and the screens are yours.*

## The Challenge

Usuals is a **Guru-level Product Challenge** on [Frontend Mentor](https://www.frontendmentor.io). On the recommended full-stack path, you ship a real, deployed product with a database, authentication, real-time communication and an external integration.

A complete submission has Core working (or Core with the cuts in Make It Smaller), the three design challenges built and written up, and the guest club alive at its own URL. It's a big build, in seven stages.

## What You're Building

A messaging app for clubs, where members:

- **Belong to several clubs** and switch between them, each in its own colors
- **Talk in channels**, public and private, with threads for side conversations
- **See messages arrive instantly**, with presence, typing and unread counts that are always right
- **Plan the next meet-up** in a channel and say whether they're going
- **React, and share photos and links**
- **Search** everything they're allowed to see in a club
- **Message each other directly**

### The Guest Experience

Your landing page includes a "Try as guest" button. Guests land in Lockside Runners, a run club 45 minutes before its run, with three more clubs to switch to. And the club is alive: while they look around, members come online, type, reply in threads, react, post a photo and say they're going, all played from a script through the same code your real-time messages use. Guests can post, react and RSVP too, and nothing they do is saved.

## What's Decided for You, and What's Yours

| Decided for you | Yours |
|-----------------|-------|
| **The product:** who it's for and the 13 Core features, with their acceptance criteria (`spec/core-requirements.md`) | **The product decisions:** the threading model, moving between clubs and channels, and notification controls (`spec/design-challenges.md`) |
| **The design system:** colors, type, shapes and the key components in `DESIGN.md`, with every club's colors derived from two | **The design:** the layout, every screen and component `DESIGN.md` doesn't cover, the interactions and the polish. Or all of it, if you start fresh (below) |
| **The data:** four sample clubs and the live guest script (`data/`) | **The engineering:** your stack, your schema, your real-time approach and how you test it |
| **The bar:** performance targets, WCAG 2.2 AA, and the checks in `spec/before-you-submit.md` | **The extras:** which Stretch features and differentiators you build, if any |

### Starting Fresh Without DESIGN.md

`DESIGN.md` is a strong default, not a requirement. If you have a design vision of your own, delete it and start fresh. That means:

- Replacing `starter/tokens.css` (and `starter/tailwind.css`, if you use it) with your own tokens
- Choosing your own curated club color pairs for Core's club colors (#2)
- Writing your own `DESIGN.md`, if you want your coding agent to follow your design. `AGENTS.md` works without one

If you keep it, **keep `DESIGN.md` true to your design.** If you change the palette, the type or a component, change `DESIGN.md` and the starter tokens in the same commit, so the agent builds your design rather than ours.

## Make It Smaller

It's a big build. If you'd like a smaller one, these are the cuts that keep it a real product. Whichever you take, say so in your README.

1. **No database, auth or sockets.** Take the frontend-only path (`spec/frontend-only.md`), where one serverless function for link previews is the only backend. You still build every screen, and the guest script plays everyone else.
2. **Short on time.** Leave out Photos (#11) and Search (#10), and add them later if you like. Still show the sample data's and the script's photos inline; skip uploading, search, and their checks in stage 5 and `before-you-submit.md`.
3. **Submit early.** A working guest URL is enough to submit. Update your solution on Frontend Mentor as each stage lands.

## Your First Hour

Steps 3 to 5 are decisions to make before stage 1.

1. **Read the product.** `spec/product-definition.md`, then skim `spec/core-requirements.md` for the shape of Core.
2. **Choose your path.** Full-stack (database, auth and real time) is recommended. If you'd rather focus on the frontend, `spec/frontend-only.md` is everything that changes: read it in place of steps 4 and 5, and set the path in `AGENTS.md`.
3. **Decide the design challenges on paper.** Threading and notifications shape your schema, so make those calls before you design it (`spec/design-challenges.md`).
4. **Choose your stack and your real-time approach together** (full-stack). Read Real-Time Infrastructure and its deployment note in `spec/technical-requirements.md`: your host limits your real-time options.
5. **Plan the guest data layer** (full-stack). Guests use most of the app without touching your database, so plan the data layer for both from stage 1: The Guest Data Layer in `spec/technical-requirements.md`, and `data/README.md` for the data and the script.
6. **Set up the folder.** Scaffold your app in this folder (`AGENTS.md` says how). Move this README into `spec/` with a plain move, not `git mv` (which stages it), so it stays out of your repo, and rename `README-template.md` to `README.md`. Record decisions in it as they happen.
7. **Start stage 1.** `spec/milestones.md` builds in seven stages, each ending in something you can demo on your live URL.

## Reference

### Project Structure

```
usuals/
├── spec/               # The product, the frontend-only path, milestones and the checks
├── guidance/           # UI patterns and accessibility
├── starter/            # Tokens, an optional Tailwind config and the logo
├── data/               # Sample clubs, the guest script, their schemas and README
├── DESIGN.md           # The design system, for you and your coding agent
├── AGENTS.md           # Context for coding agents
├── CLAUDE.md           # Loads AGENTS.md in Claude Code
├── README-template.md  # Template for your solution README
├── preview.jpg         # The design concept image above
└── .gitignore          # Keeps the reference files out of your repo
```

### Design Inspiration

These products solve parts of the same problem in very different ways.

- [Spond](https://www.spond.com): an app for sports clubs where events and RSVPs live inside the group. Draw from how attendance is a first-class object rather than a thumbs-up count.
- [Zulip](https://zulip.com): chat organized by topic, so busy channels stay readable. Draw from its structure (how conversations are kept apart), not its look.
- [Telegram](https://telegram.org): fast, light and good with media. Draw from how sending and receiving feel, and how photos sit inline.
- [Strava](https://www.strava.com) clubs: a club as a living group with a shared rhythm. Draw from club identity: the crest, the colors, the sense of a regular thing.

### What Good Looks Like

| Level | What it looks like for Usuals |
|-------|-------------------------------|
| **Adequate** | Messages send and arrive, the channel list works, and the meet-up shows. Consistent spacing and color. Looks like a chat side project with a club's colors applied. |
| **Good** | Clear rhythm between names, times and messages. Grouping, threads and reactions feel built in. The meet-up reads at a glance and the RSVP is satisfying. Switching clubs feels like walking into a different room of the same building. Looks like an early-stage product. |
| **Excellent** | The club feels alive without being noisy. Messages arrive smoothly, unread counts are always right, nothing jumps, and the phone layout is as considered as the desktop one. The guest club makes a visitor want to start one for their own friends. Looks like something a club would actually move to from WhatsApp. |

### Working with AI

Most agents read `AGENTS.md` automatically; `CLAUDE.md` loads it in Claude Code, and Gemini CLI reads it once you add it to `context.fileName` in its settings.

### Your Solution Repo

The `.gitignore` is set up to keep the challenge's reference files (`spec/`, `guidance/`, `README-template.md`, `preview.jpg`) out of your solution repo. They stay on your machine for planning and AI sessions.

`DESIGN.md`, `AGENTS.md` and `CLAUDE.md` stay in your repo. They're part of how your project is built: cloud coding agents work from your repository, and they'll need them.

## Deploying Your Project

Product Challenges require a live, publicly accessible URL.

Before you submit, work through `spec/before-you-submit.md` on your live URL.

For more guidance, see our [hosting guide](https://www.frontendmentor.io/guides/hosting-your-solution).

## Try It With Your Own Club (Full-Stack)

Optional, and the best test there is. Once it's deployed and passes the checks, invite a real group (your run club, your gaming crew, a few friends) to use it for a week. Real people find what no checklist does: the message that went to the wrong channel, the meet-up nobody could find, the notification that came at 2am.

Tell them it's a portfolio project and that nothing private belongs in it, and keep an eye on your free-tier limits. Note what they used, what confused them and what broke, fix the worst of it, and write it up in your README's "Real Use" section.

## Submitting Your Solution

Submit your solution on the platform for the rest of the community to see. Follow our [guide to submitting solutions](https://www.frontendmentor.io/guides/how-to-submit-solutions) for the full process.

When submitting, you'll need:

- **Live site URL:** Submit the URL that opens straight into your guest experience (e.g., `your-app.vercel.app/guest`, or on frontend-only the app's URL), not the landing page. This ensures our solution reporters analyze your product code rather than the homepage. Test in incognito first.
- **Repository URL:** A public repo with your solution code and completed README

For your retrospective, be specific about what you're proud of and where you'd like feedback. See our [guide to writing effective retrospectives](https://www.frontendmentor.io/guides/write-an-effective-retrospective) for tips.

## Sharing Your Solution

Product Challenges create portfolio pieces worth sharing beyond the platform:

1. Share your solution page in the **#finished-projects** channel of our [community](https://www.frontendmentor.io/community).
2. Post on LinkedIn or X, and include both your live URL and repo link.
3. Add it to your portfolio. See our [guide to using challenges in your portfolio](https://www.frontendmentor.io/guides/use-challenges-in-your-portfolio).
4. Blog about your experience. Great platforms to write on are [dev.to](https://dev.to/) and [Hashnode](https://hashnode.com/).

## Questions?

If anything in the spec is unclear or you want to discuss the challenge, join our [Discord community](https://www.frontendmentor.io/community).

## Got Feedback for Us?

We love receiving feedback! If you have anything you'd like to mention, please email hi[at]frontendmentor[dot]io.
