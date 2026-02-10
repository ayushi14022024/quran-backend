"use strict";
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
/**
 * Creating Category Schema Model
 */
const RecordingVideoSchema = new Schema(
  {
    instructor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'instructors'
    },
    recording_video: {
        type: String,
        default: ""
      },
    date:{
        type: Date,
        default: '',
        trim: true,
    }, 
    start_time:{
      type: String,
      default: '',
      trim: true,
  },
  end_time:{
      type: String,
      default: '',
      trim: true,
  },
  recording_duration:{
    type: String,
    default: '',
    trim: true,
}
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
module.exports = mongoose.model("RecordingVideo", RecordingVideoSchema);