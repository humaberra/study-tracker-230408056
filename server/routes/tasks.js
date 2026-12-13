import { Router } from 'express';
import Task, { TASK_STATUSES } from '../models/Task.js';
import Course from '../models/Course.js';
import HttpError from '../middleware/HttpError.js';
import {
  isObjectId,
  parsePositiveInt,
  pick,
  requireSomeFields,
} from '../utils/requestHelpers.js';

const router = Router();

const CREATE_FIELDS = ['title', 'course', 'status', 'dueDate'];
const UPDATE_FIELDS = ['title', 'status', 'dueDate'];
const COURSE_SUMMARY = 'name code';
const MAX_LIMIT = 50;

// GET /api/tasks?status=&course=&page=&limit=
router.get('/', async (req, res) => {
  const { status, course } = req.query;
  const filter = {};

  if (status !== undefined && status !== '') {
    if (!TASK_STATUSES.includes(status)) {
      throw new HttpError(400, `status must be one of: ${TASK_STATUSES.join(', ')}`);
    }
    filter.status = status;
  }

  if (course !== undefined && course !== '') {
    if (!isObjectId(course)) {
      throw new HttpError(400, 'Invalid course id');
    }
    filter.course = course;
  }

  const page = parsePositiveInt(req.query.page, 'page', { fallback: 1 });
  const limit = parsePositiveInt(req.query.limit, 'limit', { fallback: 10, max: MAX_LIMIT });

  const [items, total] = await Promise.all([
    Task.find(filter)
      .sort({ createdAt: -1, _id: -1 }) // newest first, _id breaks ties
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('course', COURSE_SUMMARY),
    Task.countDocuments(filter),
  ]);

  res.json({ items, page, limit, total });
});

// GET /api/tasks/:id
router.get('/:id', async (req, res) => {
  const task = await Task.findById(req.params.id).populate('course', COURSE_SUMMARY);
  if (!task) {
    throw new HttpError(404, 'Task not found');
  }
  res.json(task);
});

// POST /api/tasks
router.post('/', async (req, res) => {
  const data = pick(req.body, CREATE_FIELDS);

  // A well-formed course id that does not exist is a 404.
  // A missing or malformed one is left to the schema validation (400).
  if (isObjectId(data.course)) {
    const courseExists = await Course.exists({ _id: data.course });
    if (!courseExists) {
      throw new HttpError(404, `Course ${data.course} does not exist`);
    }
  }

  const task = await Task.create(data);
  await task.populate('course', COURSE_SUMMARY);
  res.status(201).json(task);
});

// PATCH /api/tasks/:id  (title, status, dueDate only)
router.patch('/:id', async (req, res) => {
  const update = pick(req.body, UPDATE_FIELDS);
  requireSomeFields(update, UPDATE_FIELDS);

  // dueDate: null removes the due date
  if (update.dueDate === null || update.dueDate === '') {
    delete update.dueDate;
    update.$unset = { dueDate: 1 };
  }

  const task = await Task.findByIdAndUpdate(req.params.id, update, {
    returnDocument: 'after',
    runValidators: true,
  }).populate('course', COURSE_SUMMARY);

  if (!task) {
    throw new HttpError(404, 'Task not found');
  }
  res.json(task);
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    throw new HttpError(404, 'Task not found');
  }
  res.status(204).end();
});

export default router;
