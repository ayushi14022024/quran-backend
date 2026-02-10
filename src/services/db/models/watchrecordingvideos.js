"use strict";
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
/**
 * Creating Category Schema Model
 */
const watchrecordingvideosSchema = new Schema(
  
  {
    
    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users'
    },
    recordingvideo_id:{
          type: mongoose.Schema.Types.ObjectId,
      ref: 'RecordingVideo'
    },
    watch:{
        type: Boolean,
        default: false
      }
  
  
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
module.exports = mongoose.model("watchrecordingvideos", watchrecordingvideosSchema);




