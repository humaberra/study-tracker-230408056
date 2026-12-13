// Inserts a few courses and tasks. Safe to run many times:
// every write is an upsert keyed on a natural key, so nothing is duplicated.
//   Docker:      docker compose exec api node seed.js
//   Development: npm run seed   (inside server/)
import mongoose from 'mongoose';
import config from './config.js';
import Course from './models/Course.js';
import Task from './models/Task.js';

const courses = [
  { code: 'WEB101', name: 'Web Programming' },
  { code: 'DB201', name: 'Database Systems' },
  { code: 'ALG150', name: 'Algorithms' },
];

const tasks = [
  { course: 'WEB101', title: 'Read about express.Router', status: 'done' },
  { course: 'WEB101', title: 'Write the central error handler', status: 'doing' },
  { course: 'WEB101', title: 'Configure nginx reverse proxy', status: 'todo', dueDate: '2026-12-16' },
  { course: 'WEB101', title: 'Write the README evidence', status: 'todo', dueDate: '2026-12-17' },
  { course: 'DB201', title: 'Normalisation exercises', status: 'doing' },
  { course: 'DB201', title: 'Index design homework', status: 'todo', dueDate: '2026-12-20' },
  { course: 'ALG150', title: 'Practice dynamic programming', status: 'todo' },
];

async function seed() {
  await mongoose.connect(config.mongodbUri, { serverSelectionTimeoutMS: 5000 });
  await Course.syncIndexes();

  const idByCode = {};
  for (const course of courses) {
    const doc = await Course.findOneAndUpdate(
      { code: course.code },
      { $set: { name: course.name }, $setOnInsert: { code: course.code } },
      { upsert: true, returnDocument: 'after', runValidators: true },
    );
    idByCode[course.code] = doc._id;
  }

  let created = 0;
  for (const task of tasks) {
    const courseId = idByCode[task.course];
    const result = await Task.updateOne(
      { title: task.title, course: courseId },
      {
        $setOnInsert: {
          title: task.title,
          course: courseId,
          status: task.status,
          ...(task.dueDate ? { dueDate: new Date(task.dueDate) } : {}),
        },
      },
      { upsert: true, runValidators: true },
    );
    created += result.upsertedCount;
  }

  const [courseCount, taskCount] = await Promise.all([
    Course.countDocuments(),
    Task.countDocuments(),
  ]);
  console.log(`[seed] ${courses.length} seed courses ensured, ${created} new task(s) inserted.`);
  console.log(`[seed] Database now has ${courseCount} course(s) and ${taskCount} task(s).`);
}

seed()
  .catch((err) => {
    console.error('[seed] Failed:', err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
