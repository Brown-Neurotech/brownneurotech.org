# Brown Neurotech

Website for Brown Neurotech, a student community exploring neurotechnology.

## Development

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Structure

```
app/                     # routes: /, /about, /programs, /team, /join (layout.tsx adds Loader, Navbar, Footer)
lib/
├── photos.ts            # photo metadata and attribution
├── site.ts              # site facts, nav, footer and social links, sign-up URL
├── content.ts           # all page copy
├── gsap.ts              # the one place GSAP and its plugins are registered
└── boot.ts              # loading-screen coordination (holdBoot / useBootReady)
components/
├── figures/             # SVG figures for the signal-path section, and their GSAP timelines
├── illustrations/       # inline SVG illustrations for the program cards
├── layout/              # site-wide chrome: Navbar, Footer, PageContainer
├── loader/              # first-visit loading screen and its pre-paint script
├── motion/              # Reveal and SplitHeading scroll animations
├── sections/            # page blocks, grouped by page (about/, programs/, join/)
├── threejs/             # hero scene: procedural brain (brain/) and the electrode array
└── ui/                  # shared pieces: buttons, labels, headers, cards
public/images/           # third-party photos; licences in CREDITS.md, data in lib/photos.ts
public/models/           # 3D models
```

## Editing

- **Copy** lives in `lib/content.ts`; links and the sign-up form URL live in `lib/site.ts`.
  Links with an empty `href` are hidden, and the join page reads "Sign-ups open soon"
  until `SITE.signupUrl` is set.
- **Team** members live in `content/team/`, one `firstname_lastname.yaml` per person with
  `name`, `position`, `order` (lowest first), and an optional `photo` path under `public/`.
- **Animation**: GSAP drives the loader, scroll reveals, the signal-path figures and the
  hero camera; import it from `@/lib/gsap` only. `motion` is used for the navbar menus.
  Markup renders in its finished state and animations add the starting state, so
  content stays visible without JavaScript or with reduced motion.
- **Hero scene**: `components/threejs/stage.ts` holds the shared camera state. The brain
  is generated in code (`brain/geometry.ts`) and is a stylised drawing, not anatomy.

## License

Code is MIT licensed. The name, written content, illustrations and 3D models are not;
see [LICENSE](LICENSE). Photographs are third-party Creative Commons works, credited in
[public/images/CREDITS.md](public/images/CREDITS.md).
