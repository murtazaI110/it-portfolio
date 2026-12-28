# IT Support & Infrastructure Portfolio

A lightweight, responsive, static portfolio built with semantic HTML5, modern CSS, and minimal vanilla JavaScript — zero framework bloat, no build step required, and easy to deploy on GitHub Pages, Cloudflare Pages, or Netlify.

## Folder Structure

```text
it-portfolio/
├── index.html                           # Main single-page portfolio
├── assets/
│   ├── css/
│   │   └── styles.css                   # Theme tokens, light/dark mode, layout, print styles
│   ├── js/
│   │   └── main.js                      # Theme toggle, adaptive nav, scrollspy, case-study filter
│   └── img/
│       └── favicon.svg                  # Minimal terminal favicon
├── projects/
│   └── gym-management-system.html       # Academic project page (ready for real repo details)
├── labs/
│   └── home-lab-setup.html              # HP EliteBook 845 G7 / VMware home lab docs
├── case-studies/
│   └── template.html                    # Reusable anonymized troubleshooting template
├── .gitignore
└── README.md
```

## Run Locally

Using Python (no extra packages needed):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Customization Checklist (Before Publishing)

Search for `TODO` across the project and replace placeholder fields with your real details:

- [ ] **Display name:** Replace `Your Name` in `index.html`, `projects/gym-management-system.html`, `labs/home-lab-setup.html`, and `case-studies/template.html`.
- [ ] **Profile links:** Update GitHub (`https://github.com/your-username`), LinkedIn (`https://www.linkedin.com/in/your-profile`), and email (`your.email@example.com`).
- [ ] **Role bullets:** Review the bullet points under **Impero IT Services** and **QX Global Group** so each role reflects exactly what you owned.
- [ ] **Gym Management System:** Fill in your exact stack, year, features, repo link, and sanitized screenshots in `projects/gym-management-system.html`.
- [ ] **Troubleshooting case studies:** Duplicate `case-studies/template.html` for each sanitized write-up and link to them from `index.html`.

## Privacy & Sanitization Rules

Never commit or publish:

- Company internal/public IP addresses or subnet details
- MAC addresses, serial numbers, or Wi-Fi keys
- Employee names, emails, or ticket IDs
- Passwords, tokens, or credentials
- Unredacted production screenshots or logs
