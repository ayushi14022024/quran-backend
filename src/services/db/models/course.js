"use strict";
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
/**
 * Creating Category Schema Model
 */
const CourseSchema = new Schema(
  {
    course_pic: {
      type: String,
      trim: true,
    },
    course_title: {
        type: String,
        trim: true,
        required: true,
    },
    course_content : {
        type: String,
        trim: true,
        required: true,
    },
    discription : {
      type: String,
      trim: true,
      required: true,
  },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
module.exports = mongoose.model("Course", CourseSchema);