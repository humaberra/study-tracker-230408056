// An error that already knows which HTTP status it should become.
// Routes simply `throw new HttpError(404, 'Course not found')`.
export default class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}
