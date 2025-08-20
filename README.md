# AT&T-Themed AI Coach — **Tablet-First PWA (No Server Needed)**

This is a clean, polished **AT&T-inspired** (unofficial) Progressive Web App that runs **directly on iPad in Safari** — no backend/server required.

- **Chat + Image Upload** coaching.
- **Settings → API Key (optional):** store your OpenAI key in device storage (local). If you don’t add a key, it still works in **Demo Mode**.
- **Installable PWA:** in Safari, tap Share → “Add to Home Screen.”

> ⚠️ Branding: AT&T-inspired colors only. No official marks/logos are included.

## Quick Start (iPad/Safari)
1. Upload this folder to any static host (e.g., **GitHub Pages**, Netlify, Vercel static).  
   *Or run locally on a computer: `npm i && npm run dev` then open from iPad on your LAN.*
2. Open the URL in Safari on your iPad.
3. Tap the gear ⚙️ → **Enter API Key** (optional) to enable real AI.  
   If you skip, the app runs in **Demo Mode** with helpful mock coaching.

## Local dev (optional)
```bash
npm i
npm run dev    # http://localhost:5173
npm run build  # outputs /dist for static hosting
```

## Security
- Storing an API key client-side means the key lives on-device. Use a proxy if you need stricter control.
- Do not paste confidential customer data. Follow your company’s privacy policy.

License: MIT
