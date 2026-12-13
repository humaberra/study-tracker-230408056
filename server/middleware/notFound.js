import HttpError from './HttpError.js';

// Registered after all routers: every request that reaches it matched no route.
export default function notFound(req, res, next) {
  next(new HttpError(404, `Cannot ${req.method} ${req.originalUrl}`));
}
