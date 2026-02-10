"use strict";
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
/**
 * Creating Category Schema Model
 */
const rattingSchema = new Schema(
  
  {
    instructor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'instructors'
    },
    student_id: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users'
    }],
    schedule_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'schedule'
    },

    ratting: {
      type: Number,
      default: 0
    },
  
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
module.exports = mongoose.model("ratting", rattingSchema);




