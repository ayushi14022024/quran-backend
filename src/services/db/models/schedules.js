"use strict";
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
/**
 * Creating Category Schema Model
 */
const scheduleSchemaSchema = new Schema(
  {
  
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
date:{
        type: Date,
        default: '',
        trim: true,
    },
video_call_id: {
      type: Number,
      default: 0
    },
agoraToken:{ type: String,
    default: ''
},
agorachannelName:{ type: String,
  default: ''
},
  },
  {
    timestamps: true,
  }
);


const scheduleSchema = new Schema(
  {
  
    instructor_id: {
      type: mongoose.Schema.Types.ObjectId,
  ref: 'instructors'
  },
   
    schedule: {
      type: [scheduleSchemaSchema],
      default: [],
    },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
module.exports = mongoose.model("schedule", scheduleSchema);