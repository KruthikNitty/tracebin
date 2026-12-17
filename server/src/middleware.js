import jwt from 'jsonwebtoken';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Returns a trimmed string, or throws 400. Also blocks query objects like {$ne: null}. */
export function text(value, field, max = 200) {
  if (typeof value !== 'string' || !value.trim()) throw new HttpError(400, `${field} is required`);
  if (value.length > max) throw new HttpError(400, `${field} is too long (max ${max})`);
  return value.trim();
}

export function requireUser(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).sub;
  } catch {
    throw new HttpError(401, 'Please log in');
  }
  next();
}

export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  if (err.name === 'CastError') status = 404;
  if (status === 500) console.error(err);
  const message = status === 500 ? 'Something went wrong' : err.name === 'CastError' ? 'Not found' : err.message;
  res.status(status).json({ error: message });
}
