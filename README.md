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
app/                     # routes (layout.tsx wraps every page with Navbar + Footer)
components/
├── illustrations/       # inline SVG illustrations for the activity cards
├── layout/              # site-wide chrome: Navbar, Footer, PageContainer
│   ├── navbar/          # mega menu, mobile menu, nav items
│   └── footer/          # electrode dot field
├── sections/            # page blocks: Hero, WhatWeDo
├── threejs/             # 3D electrode array for the hero
└── ui/                  # shared pieces: ActivityCard, SectionHeader, BackgroundRippleEffect
public/models/           # 3D models
```

Copy lives directly in the component that renders it. Components used by only one
route can be colocated in a private `app/<route>/_components/` folder.
