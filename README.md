# Usuals: [Your Name]

A real-time messaging app for clubs of friends, with channels, threads, reactions, photos, presence and the next meet-up.

**Challenge:** [Group chat app on Frontend Mentor](https://www.frontendmentor.io/challenges/group-chat-app)

**Live URL:** [group-chat-app.elhuzain.com](https://group-chat-app.elhuzain.com)
**Guest URL:** [group-chat-app.elhuzain.com/guest](https://group-chat-app.elhuzain.com/guest) (coming in stage 1)
**Path:** Full-stack

![Screenshot of your solution](./screenshot.png)

---

## Overview

<!-- Brief description of your implementation. What did you build? What's the experience like? -->

### Tech Stack

<!-- List your technology choices -->

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router), Tailwind v4 |
| Database | Supabase Postgres |
| Authentication | Supabase Auth |
| Real-Time | Supabase Realtime |
| Link Previews | e.g. your own route / a serverless function |
| File Storage | Supabase Storage |
| Hosting | |
| Styling | |
| Other | |

---

## Design Decisions

These are the product and design choices I made where the spec left room for interpretation.

### Conversation Threading Model

<!-- How did you solve the "braided conversation" problem? What threading approach did you choose and why? -->

**The problem I was solving:** In a busy club channel, several conversations get mixed together, and replies lose track of the message they answer.

**My approach:** Slack-style threads.

- Any channel message can start a thread. The parent message shows how many replies it has and opens the thread.
- On desktop the thread opens in a side panel next to the channel. On phones it opens full screen, with a back button to the channel.
- Thread replies stay in the thread. There's no "also send to channel" option for now.
- Thread activity only notifies people who are @mentioned in a reply. Everyone else sees the parent's reply count go up.

**Why I chose this approach:** It keeps the main channel readable while each side conversation stays together. It also maps directly onto the data: each reply has a `parentId` pointing to the message it branches from.

**What I'd do differently:**

### Moving Between Clubs and Channels

<!-- How do people switch clubs, find channels and DMs, and see what's unread? How does it work on a phone? -->

**The problem I was solving:** Members belong to several clubs, each with public channels, private channels and DMs. They need to see at a glance where something is happening and get there quickly, on a phone as much as on a laptop.

**My approach:**

- **Club switcher:** a narrow column of club crests on the left, Discord/Slack style. Each crest shows the club's next meet-up under it. A dot marks clubs with unread messages, and a ring marks the current club.
- **Channel list:** channels and direct messages in two separate sections, each sorted by recent activity, so busy conversations rise to the top. Private channels show a lock instead of `#`.
- **Unread vs mentioned:** a channel with new messages shows its name in bold. A mention adds a number badge ("@1"), so "someone needs me" stands out from "something's new".
- **On a phone:** the club and channel list is the home screen, with the clubs as a row along the top. Tapping a channel opens it full screen, and a back button returns to the list.

**Why I chose this approach:** The club column makes every club one tap away and shows where activity is without opening anything. Sorting by activity keeps a 30-channel club as easy to use as a 5-channel one. On phones, a list you go back to is the pattern people already know from messaging apps.

**What I'd do differently:**

### Notification Controls

<!-- How did you give members control over notifications without overwhelming them? -->

**The problem I was solving:** A club produces a lot of messages, and most of them don't need anyone's attention. A few really do, like a mention or a canceled meet-up. Members need control without a settings page as overwhelming as the noise.

**My approach:** One per-channel setting, changed from a menu in the channel header:

| Setting | New messages | @mentions |
|---------|--------------|-----------|
| **All messages** (default) | Bold channel name and unread count | "@" badge |
| **Mentions only** | No bold or count | "@" badge |
| **Muted** | No bold or count, channel dimmed in the list | No badge |

- What the setting controls is the unread badges in the channel list and the club switcher. There are no browser pop-up notifications for now.
- Every channel starts on **All messages**, including the club's main channel and channels you create.
- **A canceled meet-up always reaches you** if you said you're going, even in a muted channel. It shows as a mention badge on that channel.

**Why I chose this approach:** One setting with three options covers what members actually need, and it's changed right where the noise happens. Everything starting on *All messages* means a new member doesn't miss anything until they choose to turn it down. Canceled meet-ups bypass muting because missing one has a real-world cost: showing up to an empty pub.

**What I'd do differently:**

### Design System

<!-- Did you keep the DESIGN.md you started with, adapt it, or replace it? What did you change, and why? -->

### Other Design Choices

<!-- Document any other significant design decisions: the meet-up, the composer, message actions on phones, presence, the landing page, the guest experience. -->

---

## Technical Decisions

<!-- The architecture behind the product. One short paragraph each: what you chose, why, and what you traded away. A diagram of how a message travels from one browser to another is worth adding. -->

- **Real-time transport and hosting:**
- **Optimistic sends:** how a sent message reconciles with the server without jumping or doubling
- **Reconnect and replay:** how a client catches up after a dropped connection without gaps or duplicates
- **Privacy:** how a private channel stays private in the database, the API, search, mentions, unread counts and real-time subscriptions
- **Read state and unread counts:**
- **Meet-up times:** how they're stored so "tonight" and the countdown are right for everyone
- **Guest mode:** how the script enters the same pipeline as real events, and how guests are kept away from the real database (frontend-only: your simulated server, and how #committee is stripped from the build)
- **Link previews:** how your server refuses addresses on its own network, and what it caches
- **What I tried to break:** for example, reading a private channel as a non-member through the API or a real-time subscription

---

## Development Journey

### Initial Approach vs. Final

<!-- What was your initial plan? What changed as you built? Were there any pivots? -->

### Decisions Reconsidered

<!-- What seemed right at first but needed rethinking? Why did you change course? -->

### What Surprised Me

<!-- What was harder than expected? Easier? What didn't you anticipate? -->

### Session Breakdown

<!-- How did you structure your working sessions? What did you accomplish in each? Add rows for however many sessions you worked across. -->

| Session | Focus | What I Accomplished |
|---------|-------|-------------------|
| 1 | | |
| 2 | | |
| 3 | | |

---

## AI Collaboration Reflection

<!-- This section documents how you worked with AI throughout the project. -->

### How I Used AI

<!-- What was AI most helpful for? Where did you rely on your own judgment? -->

### What Worked Well

<!-- Which prompting strategies or collaboration patterns produced the best results? -->

### What I Learned

<!-- How did your approach to AI collaboration evolve across sessions? What would you do differently next time? -->

### Where I Pushed Back

<!-- Were there moments where AI suggestions weren't right? How did you identify and correct course? -->

---

## Differentiators

### Chosen Differentiator(s)

<!-- Which differentiator(s) did you pick from the spec? -->

**1. [Differentiator Name]**

**Why I chose this:**

**How it enhances the product:**

**Implementation highlights:**

**What I learned:**

<!-- Repeat for second differentiator if applicable -->

---

## Self-Assessment

Rate your implementation honestly. This self-awareness is part of the portfolio artifact. Score against the challenge README's "What Good Looks Like": 1 to 2 is Adequate, 3 to 4 is Good and 5 is Excellent. For Performance, use the targets in the technical requirements.

| Category | Rating | Notes |
|----------|--------|-------|
| **Works for real users**: Deployed, functional end-to-end | /5 | |
| **Real-time experience**: Messages, presence, and typing feel instant and reliable | /5 | |
| **Design-it-yourself features**: Quality and thoughtfulness of threading, navigation and notification solutions | /5 | |
| **Design quality**: Typography, spacing, visual hierarchy, polish | /5 | |
| **Responsive design**: Fully functional and well-designed across devices | /5 | |
| **Performance**: Fast load, smooth scrolling, efficient real-time updates | /5 | |
| **Accessibility**: Keyboard nav, screen reader support, contrast, real-time announcements | /5 | |
| **Edge case handling**: Empty states, errors, disconnection, loading, large channels | /5 | |
| **Code quality**: Clean, maintainable, well-structured | /5 | |
| **Landing page**: Compelling, communicates value, visually polished | /5 | |
| **Guest experience**: Feels alive within seconds, realistic conversations, full features | /5 | |

### Lighthouse Scores

<!-- Run Lighthouse on your deployed landing page and guest URL, and record both -->

| Category | Landing page | Guest URL |
|----------|--------------|-----------|
| Performance | | |
| Accessibility | | |
| Best Practices | | |

### Accessibility Testing

<!-- What did you test, and with what? -->

- **Keyboard only:**
- **Screen reader (which one):**
- **Phone screen reader (VoiceOver or TalkBack):**
- **200% zoom and 320px wide:**
- **Reduced motion:**
- **Automated audit (which tool):**

### Strengths

<!-- What are you most proud of in this project? -->

### Areas for Improvement

<!-- What would you improve with more time? Be specific. -->

---

## Real Use

<!-- Optional, full-stack only. If you ran it with a real group: who, for how long, what they used, what confused them, what broke, and what you changed because of it. -->

---

## Known Limitations

<!-- What doesn't work perfectly? What's missing? What would you add in a v2? -->

---

## Running Locally

```bash
# Clone the repo
git clone [your-repo-url]
cd usuals

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Fill in your credentials

# Run the development server
npm run dev
```

### Environment Variables

| Variable | Description |
|----------|------------|
| | |

---

## Acknowledgments

Built as a [Frontend Mentor Product Challenge](https://www.frontendmentor.io).
