import serverless from 'serverless-http';
import app from '../../server/src/app.js';

const run = serverless(app);

export const handler = (event, context) => {
  // The rewrite can hand over either path form; Express only knows /api/...
  const path = event.path.replace(/^\/\.netlify\/functions\/api/, '/api');
  return run({ ...event, path }, context);
};
