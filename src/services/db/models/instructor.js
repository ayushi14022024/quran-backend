'use strict';
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const bcrypt = require('bcryptjs');
const config = require('../../../config/environments');
/**
 * Creating instructor Schema Model
 */

const EmployeeHistorySchema = new Schema(
    {
      employee_name: {
        type: String,
        default:""
      },
      employee_start_date:{
        type: Date,
        default: '',
        trim: true,
    },
    employee_end_date:{
        type: Date,
        default: '',
        trim: true,
    },
    },
    {
      timestamps: true,
    }
  );

const CertificationSchema = new Schema(
    {
      certification_title: {
        type: String,
        default:""
      },
      certification_date:{
        type: Date,
        default: '',
        trim: true,
    },
    certification_details:{
        type: String,
        default: '',
     
    },
    },
    {
      timestamps: true,
    }
  );

  const IjazahSchema = new Schema(
    {
      ijazah_title: {
        type: String,
        default:""
      },
      ijazah_date:{
        type: Date,
        default: '',
        trim: true,
    },
    ijazah_details:{
        type: String,
        default: '',
     
    },
    ijazah_document: {
        type: String,
        trim: true,
        default: '',
    },
    },

    {
      timestamps: true,
    }
  );

const instructorSchema = new Schema({
    instructorid:{
        type: String,
       
    },
    name: {
        type: String,
        default: '',
        trim: true,
    },
    device_token: {
        type: String,
        default: ''
    },
    device_type:{
        type: String,
        default: '1',
        enum: ['1', '2']
    },
    access_token: {
        type: String,
        default: ''
    },
    email: {
        type: String,
        required: true,
        trim: true,
    },
    password: {
        type: String,
        default: '',
        trim: true,
    },
    email_verified: {
        type: Boolean,
        default: false,
    },
    phone_number: {
        type: String,
        trim: true,
    },
    instructor_phone_verified: {
        type: Boolean,
        default: false,
    },
    login_way: {
        type: String,
        enum: ['local', 'facebook', 'google', 'apple'],
        default: 'local',
    },
    agreedToTerms: {
        type: Boolean,
        // default: false,
    },
    role: {
        type: String,
        default: "teacher",
    },
    profile_pic: {
        type: Object,
        default: [],
    },
    instructor_bio: {
        type: String,
        default: '',
    },
    instructor_showpassword: {
        type: String,
        default: '',
    },
    active: {
        type: Boolean,
        default: true
    },
    deleteinstructor_status:{
        type: Boolean,
        default: false
    },
    about: {
        type: String,
        default: '',
        trim: true,
    },
    teaching_language: [{
		type: String,
		trim: true,
		default: ''
	}],
    time_zone: {
		type: String,
		trim: true,
		default: ''
	},
 
    teaching_subject: [{
        type: mongoose.Schema.Types.ObjectId,
		ref: 'Course'
	}],
    hourly_rate: {
        type: Number,
        default: 0,
		
	},
    ratting: {
        type: Number,
        default: 0
		
	},
    
    
    dob: {
        type: String,
        default: ""
    },
    sex: {
        type: String,
        enum: [null, 'male', 'female', 'others'],
        default: null
    },
   
    address: {
     
        city: { type: String, default: "" },

        country: { type: String, default: "" },
    },

    landmark:{
        type: String,
        default: ""
    },
    employee_history: {
        type: [EmployeeHistorySchema],
        default: [],
      },
    certification: {
        type: [CertificationSchema],
        default: [],
      },
    // ijazah: {
    //     type: [IjazahSchema],
    //     default: [],
    //   },
    ijazah_document: [{
        type: String,
        default: '',
        trim: true,
    }],
    ijazah_title: [{
        type: String,
        trim: true
    }],
    ijazah_date: [{
        type: String,
        trim: true
    }],
    ijazah_details: [{
        type: String,
        trim: true
    }],
    fiqh: {
        type: String,
        default: '',
        trim: true,
    },
    sect: {
        type: String,
        default: '',
        trim: true,
    },
    upload_pic: {
        type: String,
        default: '',
        trim: true,
      },
    upload_video: {
        type: String,
        default: '',
        trim: true,
      },
    upload_recitation: {
        type: String,
        default: '',
        trim: true,
      },
      test_attampt: {
        type: Number,
        default: 0
      },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
/**
 * Method to Encrypt instructor password before Saving to Database
 */
instructorSchema.pre('save', function(next) {
    let instructor = this;
    let salt = config.bcrypt.saltValue;
    // only hash the password if it has been modified (or is new)
    if (!instructor.isModified('password')) {
        return next();
    }
    // generate a salt
    bcrypt.genSalt(salt, function(err, salt) {
        if (err) return next(err);
        // hash the password with new salt
        bcrypt.hash(instructor.password, salt, function(err, hash) {
            if (err) return next(err);
            // override the plain password with the hashed one
            instructor.password = hash;
            next();
        });
    });
});
instructorSchema.index({ location: '2dsphere' });
module.exports = mongoose.model('instructors', instructorSchema);