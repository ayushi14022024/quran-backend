const JoiBase = require("@hapi/joi");
const JoiDate = require("@hapi/joi-date");

const Joi = JoiBase.extend(JoiDate);
/**
 * JOI Validation Schema for Profile Route
 */
const number_validation = /^[0-9]*$/;
const float_number_validation = /^[0-9.]*$/;
module.exports = {
  updateProfile: Joi.object().keys({
    name: Joi.string().min(3).max(16).regex(/^[0-9A-Za-z\s!"#$%&'()*+,-./:;<=>?@[\\\]^_`{|}~]+$/).error(new Error('instructorName must be minimum of 6 character and maximum of 16 characters long !')),
    phone_number: Joi.string().min(10).required().label('Phone Number'),
    email: Joi.string().required().label('Email'),
    sex:Joi.string().required().label('Instructor Gender'),
    country: Joi.string().required().label('country'),
    city: Joi.string().required().label('city'),
    teaching_language: Joi.array().allow("").optional().label('Language'),
    teaching_subject:Joi.array().required().label('Subject'),
    dob:Joi.string().allow("").optional().label('DOB'),
    time_zone:Joi.string().required().label('Time Zone'),
    hourly_rate: Joi.string().allow("").optional().label('Hourly Rate')
 
    
  }),
  changePassword: Joi.object().keys({
    old_password: Joi.string().required().label("Old Password"),
    new_password: Joi.string().required().label("New Password"),
    confirm_password: Joi.string()
            .valid(Joi.ref('new_password'))
            .required()
            .error(new Error('Confirm password and new password must be same'))
  }),
  addProfilebyAdmin: Joi.object().keys({
    instructorid:Joi.string().required().label('Instructor Id'),
    name: Joi.string().min(3).max(16).required().regex(/^[0-9A-Za-z\s!"#$%&'()*+,-./:;<=>?@[\\\]^_`{|}~]+$/).error(new Error('instructorName must be minimum of 6 character and maximum of 16 characters long !')),
   // name: Joi.string().required().regex(/^[a-zA-Z. ]*$/).error(new Error('instructorname should not contain any special characters and numbers!')),
    phone_number:Joi.string().min(6).max(16).required().label('Phone Number'),
    email: Joi.string().required().label('Email'),
    // instructor_role: Joi.string().required().label('Role'),
    password: Joi.string().min(6).required().label('Password'),
    confirm_password: Joi.string()
        .valid(Joi.ref('password'))
        .required()
        .error(new Error('Confirm password and password must be same')),
       
          street: Joi.string().allow("").optional().label("Street"),
          // landmark:Joi.string().trim().optional().label("Landmark"),
          city: Joi.string().allow("").optional().label("City"),
          // district: Joi.string().trim().optional().label("District"),
          state: Joi.string().allow("").optional().label("State"),
          pin: Joi.string().allow("").optional().label("Pin"),
          country: Joi.string().allow("").optional().label("Country"),

    cost: Joi.string().required().label('Cost'),
   
}),

updateProfilebyAdmin: Joi.object().keys({
  name: Joi.string().min(3).max(16).regex(/^[0-9A-Za-z\s!"#$%&'()*+,-./:;<=>?@[\\\]^_`{|}~]+$/).error(new Error('instructorName must be minimum of 6 character and maximum of 16 characters long !')),
    phone_number: Joi.string().min(10).allow("").optional().label('Phone Number'),
    email: Joi.string().required().label('Email'),
    sex:Joi.string().required().label('Instructor Gender'),
    country: Joi.string().required().label('country'),
    city: Joi.string().required().label('city'),
    teaching_language: Joi.array().allow("").optional().label('Language'),
    teaching_subject:Joi.array().required().label('Subject'),
    landmark:Joi.string().allow("").optional().label('Address'),
    dob:Joi.string().allow("").optional().label('DOB'),
    time_zone:Joi.string().required().label('Time Zone'),
    hourly_rate: Joi.string().allow("").optional().label('Hourly Rate'),
    password: Joi.string().allow("").optional().min(6).label('Password'),
    upload_pic :Joi.string().allow("").optional().label("Picture"),
    upload_video :Joi.string().allow("").optional().label("Video"),
    upload_recitation :Joi.string().allow("").optional().label("Recitation"),
    fiqh :Joi.string().allow("").optional().label("Fiqh"),
    sect :Joi.string().allow("").optional().label("Sect"),
    about:Joi.string().allow("").optional().label("About"),
  }),
  instructor_deleteAccount: Joi.object().keys({
    active: Joi.boolean().required().label("Active Status"),
    
  }),
};
