"use strict";
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
/**
 * Creating Category Schema Model
 */
const inviteSchema = new Schema(
  
  {
    instructor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'instructors'
    },
    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Users'
    },
    subject: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    }],
    schedule_id: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'schedule'
    }],
	status: {
		type: String,
		trim: true,
		default: 'created'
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
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
module.exports = mongoose.model("Invite", inviteSchema);




