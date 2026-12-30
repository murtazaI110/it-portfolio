# Murtaza Ikhlas | IT Infrastructure Portfolio

My portfolio as an IT Support and Infrastructure engineer, working toward System Administration and DevOps. It covers my skills, experience, projects and home lab.

## Built With

- **Astro** (static site output) & **TypeScript** (strict mode)
- **CSS** (custom design tokens, responsive layout, light/dark theme, print styles)
- **Docker** (multi-stage Node build + Nginx serve) & **Docker Compose**
- **GitHub Actions** (automated deployment to GitHub Pages)

## Folder Structure

```text
it-portfolio/
├── .github/workflows/
│   └── deploy.yml                   # GitHub Pages deployment workflow
├── public/
│   └── favicon.svg                  # Browser tab icon
├── src/
│   ├── components/
│   │   ├── Footer.astro             # Shared site footer
│   │   └── Header.astro             # Shared header & responsive navigation
│   ├── layouts/
│   │   └── BaseLayout.astro         # Shared HTML shell, theme init, CSS & TS
│   ├── pages/
│   │   ├── index.astro              # Main portfolio page
│   │   ├── projects/
│   │   │   └── gym-management-system.astro
│   │   ├── labs/
│   │   │   └── home-lab-setup.astro
│   │   └── case-studies/
│   │       └── template.astro       # Template for future case studies
│   ├── scripts/
│   │   └── main.ts                  # Theme toggle, menu, scrollspy & filters
│   ├── styles/
│   │   └── styles.css               # Design system, responsive & print styles
│   └── utils/
│       └── url.ts                   # Base-path helper for GitHub Pages & Docker
├── astro.config.mjs                 # Astro static config (site & base)
├── compose.yaml                     # Docker Compose service on port 8080
├── Dockerfile                       # Multi-stage Node -> Nginx build
├── nginx.conf                       # Nginx static site configuration
├── package.json
├── package-lock.json
├── tsconfig.json                    # Strict TypeScript config
├── .dockerignore
├── .gitignore
└── README.md
```

## Run Locally

### With Node.js (Astro dev server)

```bash
npm install
npm run dev
```

### Type Check & Production Build

```bash
npm run check
npm run build
```

### With Docker Compose

```bash
docker compose up -d --build
```

Then open `http://localhost:8080` in a browser.

## Contact

- LinkedIn: https://www.linkedin.com/in/murtaza-ikhlas-38bb97226/
- GitHub: https://github.com/murtazaI110
