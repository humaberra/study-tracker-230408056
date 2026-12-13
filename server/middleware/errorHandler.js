import mongoose from 'mongoose';
import HttpError from './HttpError.js';

const GENERIC_MESSAGE = 'Something went wrong on the server. Please try again later.';

// Turns any thrown value into { status, message, details }.
function toHttpError(err) {
  if (err instanceof HttpError) {
    return err;
  }

  // Mongoose schema validation (required, minlength, enum, cast errors inside a document, ...)
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.name === 'CastError' ? `Invalid value for ${e.path}` : e.message,
    }));
    return new HttpError(400, 'Validation failed', details);
  }

  // A value that cannot be cast to the schema type (most often a malformed :id)
  if (err instanceof mongoose.Error.CastError) {
    if (err.path === '_id') {
      return new HttpError(400, 'Invalid id');
    }
    return new HttpError(400, 'Validation failed', [
      { field: err.path, message: `Invalid value for ${err.path}` },
    ]);
  }

  // Unique index violation reported by MongoDB
  if (err?.code === 11000) {
    const fields = Object.keys(err.keyValue ?? err.keyPattern ?? {});
    return new HttpError(
      409,
      'Duplicate value',
      fields.map((field) => ({ field, message: `This ${field} is already in use` })),
    );
  }

  // Body parser errors from express.json()
  if (err?.type === 'entity.parse.failed') {
    return new HttpError(400, 'Invalid JSON');
  }
  if (err?.type === 'entity.too.large') {
    return new HttpError(413, 'Request body too large');
  }

  return null; // unknown error -> 500
}

// The ONE error-handling middleware. Four parameters, registered last in app.js.
// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, next) {
  // A response is already being streamed: let Express close the connection.
  if (res.headersSent) {
    return next(err);
  }

  let httpError = toHttpError(err);

  if (!httpError) {
    // Full error only in the server log, never in the response
    console.error(`[error] ${req.method} ${req.originalUrl}`, err);
    httpError = new HttpError(500, GENERIC_MESSAGE);
  }

  const body = {
    error: {
      status: httpError.status,
      message: httpError.message,
    },
  };
  if (httpError.details && httpError.details.length > 0) {
    body.error.details = httpError.details;
  }

  res.status(httpError.status).json(body);
}
