"use strict";
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
/**
 * Creating Category Schema Model
 */
const BlogSchema = new Schema(
  {
    blog_title: {
        type: String,
        trim: true,
        required: true,
    },
    blog_link: {
        type: String, 
        required: true     
    },
    content : {
        type: String,
        trim: true,
        required: true,
    },
    blog_pic : {
      type: String,
      trim: true,
        required: true  
    },
    written_by: {
      type: String,
      trim: true,
      required: true,
  },
  author_designation: {
    type: String,
    trim: true,
    required: true,
},
author_pic : {
  type: String,
  trim: true,
  required: true  
},
author_discription: {
  type: String,
  trim: true,
  required: true,
},

author_media_link: {

  facebook: { type: String, default: "" },
  twitter: { type: String, default: "" },
  tumblr: { type: String, default: "" }
},
  city:{
    type: String,
    trim: true,
    required: true,
},
view_count:{
  type: Number,
		default: 0
},
like_count:{
  type: Number,
		default: 0
},

// comment_count:{
//   type: Number,
// 		default: 0
// }

  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
module.exports = mongoose.model("Blog", BlogSchema);