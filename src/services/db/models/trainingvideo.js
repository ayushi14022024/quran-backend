"use strict";
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
/**
 * Creating Category Schema Model
 */
const TrainingVideoSchema = new Schema(
  {
    title: {
      type: String,
      trim: true,
    },
    video: {
        type: String,
        default: ""
      }
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
module.exports = mongoose.model("TrainingVideo", TrainingVideoSchema);