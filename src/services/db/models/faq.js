'use strict';
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const bcrypt = require('bcryptjs');
const config = require('../../../config/environments');
/**
 * Creating instructor Schema Model
 */

const FaqdataSchema = new Schema(
    {
      question: {
        type: String,
        default:""
      },
      answer:{
        type: String,
        default: ''
    }
    },
    {
      timestamps: true,
    }
  );


const FaqSchema = new Schema({
   
    faq: {
        type: [FaqdataSchema],
        default: [],
      }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('faqs', FaqSchema);