# Kalm, webapp

The webapp of Kalm, a private wellbeing app for one person. An installable app
(PWA) for phone and computer, built with React, Vite, Tailwind and SWR.

Needs Node 20.19+ (or 22.12+) and pnpm. The API is in the repository
`kalm-backend`; start that first. Copy `.env.example` to `.env.development`,
then:

```
pnpm install
pnpm dev      http://localhost:5174
pnpm lint
pnpm build    the site, in dist/
```

`VITE_API_URL` is the API's address with `/api` at the end: in
`.env.development` for your computer, in `.env.production` for the build
(see `.env.example`).

To put it online: build, and upload what's in `dist/` (with `.htaccess`) to
the subdomain's folder. It needs https, or push and installing won't work.
Or as a container, with the `Dockerfile`: give `VITE_API_URL` when building, and
it listens on port 8080. `docker/nginx.conf` has the same rules as `.htaccess`:
change both.

- `src/pages` the screens, `src/forms` what opens in a sheet, `src/components`
  the shared parts, `src/index.css` the colours for light and dark,
  `src/lib/tones.js` which part has which colour
- The name is in `index.html`, `vite.config.js` and `public/push-sw.js`
- Speaking instead of typing uses the browser's own speech recognition, which
  may send the sound to the browser's maker
