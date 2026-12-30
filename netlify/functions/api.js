import serverless from 'serverless-http';
import app from '../../server/src/app.js';

const run = serverless(app);

export const handler = (event, context) => {
  const rawPath = event.path || '/';
  const normalized = rawPath.startsWith('/.netlify/functions/api')
    ? rawPath.replace(/^\/\.netlify\/functions\/api/, '/api')
    : rawPath.startsWith('/api')
      ? rawPath
      : `/api${rawPath.startsWith('/') ? '' : '/'}${rawPath}`;

  return run({ ...event, path: normalized }, context);
};