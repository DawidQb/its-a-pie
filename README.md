# It's a Pie!

A cheerful side-scrolling browser shooter. See [the PRD](docs/PRD.md) and [the ticket split](docs/TICKETS.md).

## Development

```sh
npm install
npm run dev        # http://localhost:5173/its-a-pie/
npm test           # unit tests
npm run lint
npm run build      # typecheck + production build into dist/
```

Pushing to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

Assets live in `public/assets` and are listed in its manifest: see [public/assets/README.md](public/assets/README.md).
