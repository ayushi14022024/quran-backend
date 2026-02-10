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
    name: Joi.string().required().min(3).max(16).regex(/^[0-9A-Za-z\s!"#$%&'()*+,-./:;<=>?@[\\\]^_`{|}~]+$/).error(new Error('UserName must be minimum of 6 character and maximum of 16 characters long !')),
    // name: Joi.string().required().regex(/^[a-zA-Z. ]*$/).error(new Error('Username should not contain any special characters and numbers!')),
     phone_number: Joi.string().min(10).required().label('Phone Number'),
     email: Joi.string().required().label('Email'),
     sex:Joi.string().required().label('Student Gender'),
     tutor_sex:Joi.string().required().label('Tutor Gender'),
     country: Joi.string().required().label('country'),
     city: Joi.string().required().label('city'),
     learnning_language: Joi.array().allow("").optional().label('Language'),
     learnning_subject:Joi.array().required().label('Subject'),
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
    userid:Joi.string().required().label('Student Id'),
    name: Joi.string().min(3).max(16).required().regex(/^[0-9A-Za-z\s!"#$%&'()*+,-./:;<=>?@[\\\]^_`{|}~]+$/).error(new Error('UserName must be minimum of 6 character and maximum of 16 characters long !')),
   // name: Joi.string().required().regex(/^[a-zA-Z. ]*$/).error(new Error('Username should not contain any special characters and numbers!')),
    phone_number:Joi.string().min(6).max(16).required().label('Phone Number'),
    email: Joi.string().required().label('Email'),
    // user_role: Joi.string().required().label('Role'),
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
    name: Joi.string().required().min(3).max(16).regex(/^[0-9A-Za-z\s!"#$%&'()*+,-./:;<=>?@[\\\]^_`{|}~]+$/).error(new Error('UserName must be minimum of 6 character and maximum of 16 characters long !')),
    // name: Joi.string().required().regex(/^[a-zA-Z. ]*$/).error(new Error('Username should not contain any special characters and numbers!')),
     phone_number: Joi.string().min(10).required().label('Phone Number'),
     email: Joi.string().required().label('Email'),
     sex:Joi.string().required().label('Student Gender'),
     tutor_sex:Joi.string().required().label('Tutor Gender'),
     country: Joi.string().required().label('country'),
     city: Joi.string().required().label('city'),
     learnning_language: Joi.array().allow("").optional().label('Language'),
     learnning_subject:Joi.array().required().label('Subject'),
     dob:Joi.string().allow("").optional().label('DOB'),
     time_zone:Joi.string().required().label('Time Zone'),
     hourly_rate: Joi.string().allow("").optional().label('Hourly Rate'),
     password: Joi.string().allow("").optional().min(6).label('Password'),
     profile_pic :Joi.string().allow("").optional().label("Picture"),
  }),
  user_deleteAccount: Joi.object().keys({
    active: Joi.boolean().required().label("Active Status"),
    
  }),
};
