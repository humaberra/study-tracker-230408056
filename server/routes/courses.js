import { Router } from 'express';
import Course from '../models/Course.js';
import Task from '../models/Task.js';
import HttpError from '../middleware/HttpError.js';
import { pick, requireSomeFields } from '../utils/requestHelpers.js';

const router = Router();

const COURSE_FIELDS = ['name', 'code'];

// GET /api/courses
router.get('/', async (req, res) => {
  const courses = await Course.find().sort({ code: 1 });
  res.json(courses);
});

// GET /api/courses/:id
router.get('/:id', async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw new HttpError(404, 'Course not found');
  }
  res.json(course);
});

// POST /api/courses
router.post('/', async (req, res) => {
  const data = pick(req.body, COURSE_FIELDS);
  const course = await Course.create(data); // ValidationError -> 400, 11000 -> 409
  res.status(201).json(course);
});

// PATCH /api/courses/:id
router.patch('/:id', async (req, res) => {
  const update = pick(req.body, COURSE_FIELDS);
  requireSomeFields(update, COURSE_FIELDS);

  const course = await Course.findByIdAndUpdate(req.params.id, update, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!course) {
    throw new HttpError(404, 'Course not found');
  }
  res.json(course);
});

// DELETE /api/courses/:id
router.delete('/:id', async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw new HttpError(404, 'Course not found');
  }

  const taskCount = await Task.countDocuments({ course: course._id });
  if (taskCount > 0) {
    throw new HttpError(
      409,
      `Cannot delete course ${course.code}: it still has ${taskCount} task(s). Delete or move them first.`,
    );
  }

  await course.deleteOne();
  res.status(204).end();
});

export default router;
