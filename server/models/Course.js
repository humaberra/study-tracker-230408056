import mongoose from 'mongoose';
import { toJSONOptions } from './toJSONTransform.js';

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name must be at most 80 characters'],
    },
    code: {
      type: String,
      required: [true, 'Code is required'],
      trim: true,
      uppercase: true,
      unique: true, // creates the unique index -> duplicate key error 11000
    },
  },
  {
    timestamps: true,
    toJSON: toJSONOptions,
  },
);

const Course = mongoose.model('Course', courseSchema);

export default Course;
