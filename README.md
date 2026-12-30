# beslower

## Environment
server/.env: copy the names from server/.env.example. ADMIN_ACCESS_KEY is new (12+ characters).
client/.env: VITE_API_URL=http://localhost:4000

## Run locally (two terminals, Node 20+)
    cd server && npm install && npm run dev
    cd client && npm install && npm run dev
Open http://localhost:5173 (admin: /admin).

## Production
    cd server && npm install && npm start
    cd client && npm install && npm run build      # output: client/dist
- Host server/ on Render or Railway. Set CLIENT_ORIGINS=https://beslower.netlify.app
- Netlify: base `client`, build `npm run build`, publish `client/dist`,
  variable VITE_API_URL=https://your-api-host (no trailing /api). Redeploy after changing it.

## Supabase
Keep row-level security ON for skins with no public insert, update or delete policy.
The server uses the service role key, so it does not need one.
