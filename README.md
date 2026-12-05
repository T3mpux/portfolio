# AI-Assisted Web Development Portfolio

Freelance portfolio demos focused on landing pages, lead capture systems, and simple business automation.

## Service Focus

I help small businesses, coaches, creators, and agencies build clean landing pages and simple lead automation systems.

Core services:

- Responsive landing pages
- Lead capture forms
- Basic lead tracking workflows
- CRM-style dashboards
- AI-assisted frontend development
- Vercel deployment

## Demo 1: GrowthPilot Coaching Landing Page

**Live demo:** https://demo-1-kappa-six.vercel.app

A conversion-focused landing page demo built for a fictional online business coach.

The goal was to create a clear lead generation page for small business owners who need better messaging, a stronger offer, and a simple follow-up system.

### Key Features

- Responsive landing page
- Clear hero section
- Problem / solution structure
- Service cards
- Testimonials
- Lead capture form
- FAQ section
- Clean SaaS-style layout

### Tools Used

- Next.js
- React
- Tailwind CSS
- Vercel
- AI-assisted development workflow

### Local Setup

Project folder: `demo-1`

```bash
cd demo-1
npm install
npm run dev
```

Open `http://localhost:3000`.

For Vercel, import this GitHub repository and set the project root directory to `demo-1`.

## Demo 3: SmileCare Clinic AI Chatbot

A responsive chatbot demo for a fictional dental clinic that answers common patient questions and collects appointment or callback requests.

### Key Features

- Clean healthcare landing page
- Service cards for teeth cleaning, whitening, emergency dental care, and braces consultation
- Predefined chatbot answers for hours, location, pricing, emergency appointments, and booking
- Appointment request flow for name, phone, preferred date, and service needed
- Unknown-question fallback with callback offer
- Mobile-responsive React and Tailwind CSS UI

### Tools Used

- Next.js
- React
- Tailwind CSS
- Predefined chatbot logic
- AI-assisted development workflow

### Local Setup

Project folder: `demo-3-ai-chatbot`

```bash
cd demo-3-ai-chatbot
npm install
npm run dev
```

Open `http://localhost:3000`.

For Vercel, import this GitHub repository and set the project root directory to `demo-3-ai-chatbot`.

## Portfolio Case Study

### Problem

Small business owners often have unclear offers, weak lead capture flows, and no simple way to turn website visitors into potential clients.

### Solution

This demo presents a clean landing page with a focused offer, structured sections, social proof, FAQ, and a lead capture form.

### Result

The final page demonstrates how a small business or coach can present their offer clearly and collect leads through a simple conversion-focused page.

## Demo 4: Sereno — Cinematic Property Tour

A single-page cinematic tour of a fictional modern villa near Urla, İzmir. The video is never "played" — **scroll position is mapped to `video.currentTime`**, so the page advances like a film reel while the camera walks through the house: drone over the olive grove → entrance hall → living room → kitchen → master suite → pool.

**Live demo:** https://demo-4-rezidans.vercel.app _(deployed by the site owner)_

### Key Features

- **Scroll-driven video scrubbing** — `requestAnimationFrame` loop with exponential smoothing (lerp), so the camera glides instead of jumping
- **Chapter overlays in sync with the edit** — each chapter's `start`/`end` is the exact second the scene begins and ends in the film; overlays fade only inside their own window
- **Buffered-range guard** — the loop refuses to seek outside `video.buffered`; on a slow connection the camera waits instead of freezing
- **Keyframe-dense encoding** (`-g 1`) — every frame is a keyframe, which is what makes instant seeking possible; the cost is file size, paid deliberately
- **Three tiers** — 1280×720 desktop (10 MB), 1024×576 tablet (6.3 MB), 540×960 vertical crop for phones (4.3 MB)
- **Loading state** — a hairline progress bar driven by buffered ratio, so the 10 MB file never shows a blank screen
- **Deep links per room** — `/#03` scrolls straight to the kitchen
- **Accessibility** — `prefers-reduced-motion` swaps video for a poster and a readable, sectioned text version; the whole tour is also in a `sr-only` block for screen readers

### How the scrubbing works

```ts
// every frame: read scroll → lerp toward it → write to the video
current += (target - current) * 0.12;
if (isBuffered(current)) video.currentTime = current;
```

The `lerp` factor (0.12) is the entire "feel" of the site: higher is twitchy, lower feels laggy.

### Film production

The 27.2-second film was assembled with ffmpeg from six free-licence Pexels clips (cross-fades, grading, crop). Sources, cut points and the exact ffmpeg commands are documented in [`demo-4-rezidans/public/video/SOURCES.md`](demo-4-rezidans/public/video/SOURCES.md).

### Tools Used

- Next.js 16 (App Router, Turbopack)
- React 19
- Tailwind CSS 4
- ffmpeg (assembly, grading, keyframe encoding)
- Footage: [Pexels](https://www.pexels.com) (free licence)

### Local Setup

Project folder: `demo-4-rezidans`

```bash
cd demo-4-rezidans
npm install
npm run dev
```

Open `http://localhost:3000`.

For Vercel, import this GitHub repository and set the project root directory to `demo-4-rezidans`.

### Note on the footage

The house in the film is **not one real house** — it is an edit of six different properties chosen to look like a single continuous walk. It is a demonstration of the format (scroll as camera), not a listing for a real property. All copy is fictional.
