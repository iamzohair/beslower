import serverless from 'serverless-http';
import app from '../../server/src/app.js';

const run = serverless(app);

export const handler = (event, context) => {
  const rawPath = event.path || event.rawUrl || '/';
  const path = rawPath.startsWith('/api')
    ? rawPath
    : rawPath.replace(/^\/\.netlify\/functions\/api/, '/api');

  return run({ ...event, path }, context);
};