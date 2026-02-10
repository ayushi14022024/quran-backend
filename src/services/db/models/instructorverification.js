'use strict';
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
/**
 * Creating instructorVerification Schema Model
 */
const instructorVerificationSchema = new Schema({
	token: {
		type: String,
		required: true,
		trim: true,
		unique: true
	},
	otp: {
		type: String,
		default: ''
	},
	instructor_id: {
		type: mongoose.Schema.Types.ObjectId,
		required: true,
		ref: 'instructors'
	},
	attempts: {
		type: Number,
		default: 0
	},
	email : {
		type: String,
        required: true
	},
	instructorVerification_type: {
		type: String,
		required: true,
		enum: ['email','password','mobile']
	}
},{ timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }});

module.exports = mongoose.model('instructorVerifications', instructorVerificationSchema);
