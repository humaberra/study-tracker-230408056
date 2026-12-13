// app.js builds and exports the Express application.
// It does NOT connect to the database and does NOT listen on a port (see server.js).
import express from 'express';
import coursesRouter from './routes/courses.js';
import tasksRouter from './routes/tasks.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1); // behind nginx: req.ip comes from X-Forwarded-For

app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// One router per resource, mounted under /api/...
app.use('/api/courses', coursesRouter);
app.use('/api/tasks', tasksRouter);

// Every unmatched URL -> HttpError(404)
app.use(notFound);

// The ONE error handler, registered last
app.use(errorHandler);

export default app;
