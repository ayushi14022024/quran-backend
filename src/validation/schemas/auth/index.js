const Joi = require('@hapi/joi');
/**
 * JOI Validation Schema for Auth Route
 */
module.exports = {
    login: Joi.object().keys({
        // name: Joi.string().min(3).max(16).required().regex(/^[0-9A-Za-z\s!"#$%&'()*+,-./:;<=>?@[\\\]^_`{|}~]+$/).error(new Error('UserName must be minimum of 6 character and maximum of 16 characters long !')),
        email: Joi.string().required().label('Email'),
        password: Joi.string().min(6).required().label('Password'),
    }),
    signup: Joi.object().keys({
        name: Joi.string().min(3).max(16).regex(/^[0-9A-Za-z\s!"#$%&'()*+,-./:;<=>?@[\\\]^_`{|}~]+$/).error(new Error('UserName must be minimum of 6 character and maximum of 16 characters long !')),
       // name: Joi.string().required().regex(/^[a-zA-Z. ]*$/).error(new Error('Username should not contain any special characters and numbers!')),
        phone_number: Joi.string().min(10).required().label('Phone Number'),
        email: Joi.string().required().label('Email'),
        // user_role: Joi.string().required().label('Role'),
        password: Joi.string().min(6).required().label('Password'),
        confirm_password: Joi.string()
            .valid(Joi.ref('password'))
            .required()
            .error(new Error('Confirm password and password must be same')),
        sex:Joi.string().required().label('Student Gender'),
        tutor_sex:Joi.string().required().label('Tutor Gender'),
        country: Joi.string().required().label('country'),
        city: Joi.string().required().label('city'),
        learnning_language: Joi.array().allow("").optional().label('Language'),
        learnning_subject:Joi.array().required().label('Subject'),
        dob:Joi.string().allow("").optional().label('DOB'),
        time_zone:Joi.string().required().label('Time Zone'),
        hourly_rate: Joi.string().allow("").optional().label('Hourly Rate'),
        agreedToTerms:Joi.boolean().required().label("Agree To Terms and Condition"),
    }),
    socialLogin: Joi.object().keys({
        type: Joi.string().valid('google', 'facebook', 'apple').required().label('type'),
        access_token: Joi.string().required().label('token'),
        device_type: Joi.string().required().label('Device Type'),
        device_token: Joi.string().required().label('Device Token'),
        first_name: Joi.string().allow("").optional().label('First Name'),
        last_name: Joi.string().allow("").optional().label('Last Name'),
        email: Joi.string().allow("").optional().label('User Email')
    }),
    forgotPassword: Joi.object().keys({
        email: Joi.string().email().required().label('Email'),
    }),
    forgotPasswordMobile: Joi.object().keys({
        phone_number: Joi.number().min(10).required().label('Mobile Number'),
        app_type: Joi.string().required().label('App type')
    }),
    resetPassword: Joi.object().keys({
        email: Joi.string().required().label('Email'),
        // type: Joi.string().trim().required().label('type'),
        new_password: Joi.string().min(6).required().label('Password'),
        confirm_password: Joi.string()
            .valid(Joi.ref('new_password'))
            .required()
            .error(new Error('Confirm password and password must be same')),
    }),
    verifyEmail: Joi.object().keys({
        token: Joi.string().required().label('token'),
        type: Joi.string().valid('email').required().label('type'),
    }),

    verifyOTP: Joi.object().keys({
        email: Joi.string().required().label('Email'),
        otp: Joi.string().required().label('otp'),
    }),
    verifyPhone: Joi.object().keys({
        otp: Joi.string().min(5).max(5).required().label('token'),
    }),
    resendEmailVerification: Joi.object().keys({
        email: Joi.string().email().required().label('Email'),
    }),
    applyKyc: Joi.object().keys({
        user_id: Joi.string().required().label('user_id'),
        name: Joi.string().required().label('name'),
        email: Joi.string().required().label('email'),
        phone_number: Joi.string().required().label('phone_number'),
        street: Joi.string().required().label('street'),
        country: Joi.string().required().label('country'),
        city: Joi.string().required().label('city'),
        state: Joi.string().required().label('state'),
        zip_code: Joi.string().required().label('zip_code'),
        who_am_i: Joi.string().required().label('who_am_i'),
    }),
};