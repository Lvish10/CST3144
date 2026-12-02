# Troubleshooting

## Frontend says Failed to fetch
- Confirm Render is live.
- Open `https://m01016510-after-school.onrender.com/health`.
- Check CORS origin.
- Hard refresh GitHub Pages with Ctrl+F5.

## Backend will not start
- Check `.env`.
- Confirm `MONGODB_URI` is valid.
- Run `npm install`.
- Check whether port 3000 is already in use.

## GitHub Pages looks old
- Confirm the latest frontend commit is on `main`.
- Wait for Pages deployment.
- Use Ctrl+F5 or an incognito window.

## Atlas data seems wrong
Do not seed immediately. First inspect `/lessons`, `/teachers`, and relevant order/enrolment routes.

## Images fail
- Test `/images/math.svg`.
- Test `/images/missing.svg` and confirm HTTP 404.

## Render log confusion
Deployment logs show build/deploy activity. Runtime Logs show the Express logger middleware output.
