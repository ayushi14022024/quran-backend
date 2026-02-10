'use strict';
const logger = require('../../../services/logger');
const log = new logger('AuthController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const config = require('../../../config/environments');
const jwtService = require('../../../services/jwt');
const emailService = require('../../../services/sendEmail');
const socialLoginService = require('../../../services/socialLogin');
const responseHelper = require('../../../services/customResponse');
const templates = require('../../../utils/templates/template');
const userDbHandler = dbService.User;
const verificationDbHandler = dbService.Verification;
const instructorDbHandler = dbService.instructor;
const InstructorverificationDbHandler = dbService.instructorVerification;
/*******************
 * PRIVATE FUNCTIONS
 ********************/
/**
 * Method to Compare password
 */
let _comparePassword = (reqPassword, userPassword) => {
    return new Promise((resolve, reject) => {
        //compare password with bcrypt method, password and hashed password both are required
        bcrypt.compare(reqPassword, userPassword, function(err, isMatch) {
            if (err) reject(err);
            resolve(isMatch);
        });
    });
};

let _compareOTP = (otpCode, otp) => {
    if(otpCode === otp) return true;
};
/**
 * Method to generate jwt token
 */
let _generateUserToken = (tokenData) => {
    //create a new instance for jwt service
    let tokenService = new jwtService();
    let token = tokenService.createJwtAuthenticationToken(tokenData);
    return token;
};
/**
 * Method to generate jwt token
 */
let _generateVerificationToken = (tokenData, verification_type) => {
    //create a new instance for jwt service
    let tokenService = new jwtService();
    let token = tokenService.createJwtVerificationToken(tokenData, verification_type);
    return token;
};
/**
 * Method to update user Email verification Database
 */
let _handleVerificationDataUpdate = async(id) => {
    log.info('Received request for deleting verification token::', id);
    let deletedInfo = await verificationDbHandler.deleteVerificationById(id);
    return deletedInfo;
};

let _encryptPassword = (password) => {
    let salt = config.bcrypt.saltValue;
    // generate a salt
    return new Promise((resolve, reject) => {
        bcrypt.genSalt(salt, function(err, salt) {
            if (err) reject(err);
            // hash the password with new salt
            bcrypt.hash(password, salt, function(err, hash) {
                if (err) reject(err);
                // override the plain password with the hashed one
                resolve(hash);
            });
        });
    });
};
/**************************
 * END OF PRIVATE FUNCTIONS
 **************************/
module.exports = {
    /**
     * Method to handle user login
     */
    login: async(req, res) => {
        let reqObj = req.body;
        let isVerificationDataExists = false;
        log.info('Recieved request for Student Login:', reqObj);
        let responseData = {};
        try {
            let query = {
                email: reqObj.email
            }
            let getUser = await userDbHandler.getUserDetailsByQuery(query);
            let getInstructor = await instructorDbHandler.getinstructorDetailsByQuery(query);
            if(getUser.length==0 && getInstructor.length==0 ){
                responseData.msg = "Invalid Credentials.";
                return responseHelper.error(res, responseData);
            }
            if(getUser.length!==0){
                if (getUser[0].active==false) {
                    responseData.msg = "Student is Deleted ,you can't login ";
                    return responseHelper.error(res, responseData);
                }
                
                if (getUser[0].deleteuser_status==true) {
                    responseData.msg = "Student is Inactive by admin ,you can't login ";
                    return responseHelper.error(res, responseData);
                }
                // if (getUser[0].name!==reqObj.name) {
                //     responseData.msg = "Invalid Student Name.";
                //     return responseHelper.error(res, responseData);
                // }
                log.info(" LOGGEDIN USER :: ",getUser)
                if (!getUser.length) {
                    responseData.msg = "Invalid Credentials.";
                    return responseHelper.error(res, responseData);
                }
                let checkPassword = await _comparePassword(reqObj.password, getUser[0].password);
                if (!checkPassword) {
                    responseData.msg = "Invalid Credentials.";
                    return responseHelper.error(res, responseData);
                }
    
    
                let tokenData = {
                    sub: getUser[0]._id,
                    email: getUser[0].email,
                    // name: getUser[0].name
                };
                let token = _generateUserToken(tokenData);
                let returnResponse = {
                    user_id: getUser[0]._id,
                    name: getUser[0].name,
                    email: getUser[0].email,
                    address: getUser[0].address,
                    role: getUser[0].role,
                    // userid:getUser[0].userid,
                    // email_verify: getUser[0].email_verified,
                    token: token
                }
                responseData.msg = `Welcome ${getUser[0].name} .`;
                responseData.data = returnResponse;
                return responseHelper.success(res, responseData);
            }
           if(getInstructor.length!==0){
            if (getInstructor[0].active==false) {
                responseData.msg = "Instructor is Deleted ,you can't login ";
                return responseHelper.error(res, responseData);
            }
            
            if (getInstructor[0].deleteinstructor_status==true) {
                responseData.msg = "Instructor is Inactive by admin ,you can't login ";
                return responseHelper.error(res, responseData);
            }
            // if (getInstructor[0].name!==reqObj.name) {
            //     responseData.msg = "Invalid Instructor Name.";
            //     return responseHelper.error(res, responseData);
            // }
            log.info(" LOGGEDIN Instructor :: ",getInstructor)
            if (!getInstructor.length) {
                responseData.msg = "Invalid Credentials.";
                return responseHelper.error(res, responseData);
            }
            let checkPassword = await _comparePassword(reqObj.password, getInstructor[0].password);
            if (!checkPassword) {
                responseData.msg = "Invalid Credentials.";
                return responseHelper.error(res, responseData);
            }


            let tokenData = {
                sub: getInstructor[0]._id,
                email: getInstructor[0].email,
                // name: getInstructor[0].name
            };
            let token = _generateUserToken(tokenData);
            let returnResponse = {
                user_id: getInstructor[0]._id,
                name: getInstructor[0].name,
                email: getInstructor[0].email,
                address: getInstructor[0].address,
                role: getInstructor[0].role,
                // userid:getUser[0].userid,
                // email_verify: getUser[0].email_verified,
                token: token
            }
            responseData.msg = `Welcome ${getInstructor[0].name} .`;
            responseData.data = returnResponse;
            return responseHelper.success(res, responseData);
           }
           

        } catch (error) {
            log.error('failed to get  signup with error::', error);
            responseData.msg = 'Invalid Email ';
            return responseHelper.error(res, responseData);
        }
    },


    signup: async (req, res) => {
        console.log("signup..........");
        try {
            const { email, phone_number, password} = req.body;
            const lowercasedEmail = email.toLowerCase();
    console.log(req.body);
            log.info('Received request for Student Signup:', { email: lowercasedEmail, phone_number });
    
           const checkStudentIdNumber = await userDbHandler.getUserDetailsByQuery({ email: lowercasedEmail,active: true  });
            const deleteStudentIdNumber = await userDbHandler.getUserDetailsByQuery({ email: lowercasedEmail,active: false  });
            const checkInstructorIdNumber = await instructorDbHandler.getinstructorDetailsByQuery({ email: lowercasedEmail,active: true  });
            const deleteInstructorIdNumber = await instructorDbHandler.getinstructorDetailsByQuery({ email: lowercasedEmail,active: false  });
    
    
            if (checkStudentIdNumber.length) {
                return responseHelper.error(res, { msg: 'Student Email Already Exists.' });
            }
            if (deleteStudentIdNumber.length) {
                return responseHelper.error(res, { msg:  'Student Is Deleted By Admin But Still This Student Email Exist In Deleted Students.'  });
            }
            if (checkInstructorIdNumber.length) {
                return responseHelper.error(res, { msg: ' Email Already Exists.' });
            }
            if (deleteInstructorIdNumber.length) {
                return responseHelper.error(res, { msg:  'Instructor Is Deleted By Admin But Still This Student Email Exist In Deleted Students.'  });
            }
    // console.log(req.body.hourly_rate);



            const submitData = {
                // userid: req.body.userid,
                name: req.body.name,
                email: lowercasedEmail,
                phone_number: phone_number,
                password: password,
                address: {
               
                    city:  req.body.city,
                  
                    country:  req.body.country,
                },
                // hourly_rate:req.body.hourly_rate,
                user_showpassword:req.body.password,
                sex:req.body.sex,  
                tutor_sex:req.body.tutor_sex,
                // learnning_language:req.body.learnning_language,
                learnning_subject:req.body.learnning_subject,
                time_zone:req.body.time_zone,
                // dob:req.body.dob,
                agreedToTerms:req.body.agreedToTerms
             
            };

            const newUser = await userDbHandler.createUser(submitData);
    
            if (!newUser) {
                return responseHelper.error(res, { msg: 'Some error' });
            }
    
            log.info('Student created in the database collection', newUser);
            return responseHelper.success(res, { msg: 'Student created successfully!' });
        } catch (error) {
            log.error('Failed to create Student with error:', error);
            return responseHelper.error(res, { msg: 'Failed to create Student' });
        }
    },
 
    forgotPassword: async(req, res) => {
        let reqBody = req.body;
        log.info('Recieved request for Student forgot password:', reqBody);
        let email = reqBody.email;
        // let appType = reqBody.app_type;
        let responseData = {};
        let isVerificationDataExists = false;
        try {
            let query = {
                email: email,
                login_way: 'local'
            };
            const userData = await userDbHandler.getUserDetailsByQuery(query);
            let getInstructor = await instructorDbHandler.getinstructorDetailsByQuery(query);
            if (userData.length==0 && getInstructor.length==0 ) {
                log.error('Email does not exist for forget password request');
                responseData.msg = 'Email is not registered with us please register your self';
                return responseHelper.error(res, responseData);
            }
            if (userData.length!==0) {
                let verificationType = 'email';
                const otpCode = Math.floor(100000 + Math.random() * 900000);
    
                let templateBody = {
                    type: verificationType,
                    name: userData[0].name,
                    otp: otpCode
                };
                let emailBody = {
                    recipientsAddress: userData[0].email,
                    subject: 'OTP to change password',
                    body: templates.otpVerification(templateBody)
                };
                let otpEmail = await emailService.sendEmail(emailBody);
    
                //check if user already have forgot password request data in verification collection
                let otpQuery = {
                    user_id: userData[0]._id,
                    verification_type: verificationType
                };
    
                let otpInfo = await verificationDbHandler.getVerificationDetailsByQuery(otpQuery);
                let tokenData = {
                    email: userData[0].email
                };
                let passwordResetToken = _generateVerificationToken(tokenData, verificationType);
                if (otpInfo.length==0) {
                    let emailObj = {
                        token : passwordResetToken,
                        user_id :  userData[0]._id,
                        attempts:1,
                        email:userData[0].email,
                        verification_type: verificationType,
                        otp: otpCode
        
                    };
                    let newEmailVerification = await verificationDbHandler.createVerification(emailObj);
                    log.info('otp verification token create in the db', newEmailVerification);
                  
                }
                //if password verification data found update it with new token, else create new entry
                if (otpInfo.length) {
                    isVerificationDataExists = true;
                    let updateOtpVerificationObj = {
                        token: passwordResetToken,
                        otp: otpCode,
                        attempts: otpInfo[0].attempts + 1
                    };
                    let updateQuery = {
                        _id: otpInfo[0]._id,
                    };
                    let option = {
                        upsert: false
                    };
                    let updatedVerificationData = await verificationDbHandler.updateVerificationByQuery(updateQuery, updateOtpVerificationObj, option);
                    log.info('otp verification token updated in the db', updatedVerificationData);
                }
                if (otpEmail && !isVerificationDataExists) {
                    log.info('new forgot password entry created successfully in the database');
                }
                responseData.msg = 'Otp Sent successfully for password reset please check your mail';
                responseData.data = { token: passwordResetToken, type: 'password',email: userData[0].email}
                return responseHelper.success(res, responseData);
            }
            if (getInstructor.length!==0) {
                let verificationType = 'email';
                const otpCode = Math.floor(100000 + Math.random() * 900000);
    
                let templateBody = {
                    type: verificationType,
                    name: getInstructor[0].name,
                    otp: otpCode
                };
                let emailBody = {
                    recipientsAddress: getInstructor[0].email,
                    subject: 'OTP to change password',
                    body: templates.otpVerification(templateBody)
                };
                let otpEmail = await emailService.sendEmail(emailBody);
    
                //check if user already have forgot password request data in verification collection
                let otpQuery = {
                    instructor_id: getInstructor[0]._id,
                    instructorVerification_type: verificationType
                };
    
                let otpInfo = await InstructorverificationDbHandler.getinstructorVerificationDetailsByQuery(otpQuery);
                let tokenData = {
                    email: getInstructor[0].email
                };
                let passwordResetToken = _generateVerificationToken(tokenData, verificationType);
                if (otpInfo.length==0) {
                    let emailObj = {
                        token : passwordResetToken,
                        instructor_id :  getInstructor[0]._id,
                        attempts:1,
                        email:getInstructor[0].email,
                        instructorVerification_type: verificationType,
                        otp: otpCode
        
                    };
                    let newEmailVerification = await InstructorverificationDbHandler.createinstructorVerification(emailObj);
               
                    log.info('otp verification token create in the db', newEmailVerification);
                  
                }
                //if password verification data found update it with new token, else create new entry
                if (otpInfo.length) {
                    isVerificationDataExists = true;
                    let updateOtpVerificationObj = {
                        token: passwordResetToken,
                        otp: otpCode,
                        attempts: otpInfo[0].attempts + 1
                    };
                    let updateQuery = {
                        _id: otpInfo[0]._id,
                    };
                    let option = {
                        upsert: false
                    };
                    let updatedVerificationData = await InstructorverificationDbHandler.updateinstructorVerificationByQuery(updateQuery, updateOtpVerificationObj, option);
                    log.info('otp verification token updated in the db', updatedVerificationData);
                }
                if (otpEmail && !isVerificationDataExists) {
                    log.info('new forgot password entry created successfully in the database');
                }
                responseData.msg = 'Otp Sent successfully for password reset please check your mail';
                responseData.data = { token: passwordResetToken, type: 'password' ,email: getInstructor[0].email}
                return responseHelper.success(res, responseData);
            }
          
        } catch (error) {
            log.error('failed to process forget password request with error::', error);
            responseData.msg = 'failed to process forget password request';
            return responseHelper.error(res, responseData);
        }
    },

 resetPassword: async(req, res) => {
        let reqBody = req.body;
        let responseData = {};
        try {
        let dataquery = {
            email:reqBody.email,
            login_way: 'local'
        };
        const userData = await userDbHandler.getUserDetailsByQuery(dataquery);
        const instructorData = await instructorDbHandler.getinstructorDetailsByQuery(dataquery);

        if (userData.length==0 && instructorData.length==0 ) {
            log.error('Email does not exist for forget password request');
            responseData.msg = 'Email is not registered with us please register your self';
            return responseHelper.error(res, responseData);
        }
        if (userData.length!==0) {
            let reset_mail = userData[0].email.toLowerCase();
            log.info('Recieved request for password reset====>:', reset_mail, reqBody);
            let newPassword = reqBody.new_password;
            let responseData = {};  
    
                let query = {
                    email: reset_mail,
                    verification_type: 'email'
                };
                let verificationInfo = await verificationDbHandler.getVerificationDetailsByQuery(query);
                if (!verificationInfo.length) {
                    log.error('Invalid reset mail:', reset_mail);
                    responseData.msg = 'Invalid Password reset request or email does not exist';
                    return responseHelper.error(res, responseData);
                }
                log.info("tokenInfo", verificationInfo);
                let userId = verificationInfo[0].user_id;
                let userDetail = await userDbHandler.getUserActiveInactiveDetailsById(userId);
                let comparePassword = await _comparePassword(newPassword, userDetail.password);
                console.log("compare_password===>",comparePassword);
                if (comparePassword) {
                    log.error('Use old password:', newPassword);
                    responseData.msg = 'new password can not be same as old password';
                    return responseHelper.error(res, responseData);
                }
                
    
                let encryptedPassword = await _encryptPassword(newPassword);
                let updateUserQuery = {
                    password: encryptedPassword,
                    user_showpassword:newPassword
                };
                let updatedUser = await userDbHandler.updateUserDetailsById(userId, updateUserQuery);
                if (!updatedUser) {
                    log.error('failed to reset Student password', updatedUser);
                    responseData.msg = 'failed to reset password';
                    return responseHelper.error(res, responseData);
                }
                //delete the password token from db;
                // let removedTokenInfo = await _handleVerificationDataUpdate(passwordTokenInfo[0]._id);
                // log.info('password verification token has been removed::', removedTokenInfo);
                responseData.msg = 'Password updated successfully. Please Login to continue';
                return responseHelper.success(res, responseData);
        }

if(instructorData.length!==0){
    let reset_mail = instructorData[0].email.toLowerCase();
    log.info('Recieved request for password reset====>:', reset_mail, reqBody);
    let newPassword = reqBody.new_password;
    let responseData = {};  

        let query = {
            email: reset_mail,
            instructorVerification_type: 'email'
        };
        let verificationInfo = await InstructorverificationDbHandler.getinstructorVerificationDetailsByQuery(query);
        if (!verificationInfo.length) {
            log.error('Invalid reset mail:', reset_mail);
            responseData.msg = 'Invalid Password reset request or email does not exist';
            return responseHelper.error(res, responseData);
        }
        log.info("tokenInfo", verificationInfo);
        console.log(verificationInfo,"verificationInfo.............");
        let instructorId = verificationInfo[verificationInfo.length-1].instructor_id;
        console.log(instructorId,"instructorId...............");
        let instructorDetail = await instructorDbHandler.getinstructorActiveInactiveDetailsById(instructorId);
        console.log(instructorDetail,"instructorDetail..................");
        let comparePassword = await _comparePassword(newPassword, instructorDetail.password);
        console.log("compare_password===>",comparePassword);
        if (comparePassword) {
            log.error('Use old password:', newPassword);
            responseData.msg = 'new password can not be same as old password';
            return responseHelper.error(res, responseData);
        }
        

        let encryptedPassword = await _encryptPassword(newPassword);
        let updateinstructorQuery = {
            password: encryptedPassword,
            instructor_showpassword:newPassword
        };
        console.log(updateinstructorQuery,"updateinstructorQuery.................");
        let updatedinstructor = await instructorDbHandler.updateinstructorDetailsById(instructorId, updateinstructorQuery);
           
        if (!updatedinstructor) {
            log.error('failed to reset Teacher password', updatedinstructor);
            responseData.msg = 'failed to reset password';
            return responseHelper.error(res, responseData);
        }
     
        responseData.msg = 'Password updated successfully. Please Login to continue';
        return responseHelper.success(res, responseData);
}
     
       
        } catch (error) {
            log.error('failed to reset password with error::', error);
            responseData.msg = 'failed to reset password';
            return responseHelper.error(res, responseData);
        }
    },
 verifyOTP: async(req, res) => {
    let reqBody = req.body;
    console.log(req.body,"reqBody............");
    console.log(req.body.email,"reqBody............");
    log.info('Received request for email verification ::', reqBody);
    let responseData = {};
    try {
        let otpCode=reqBody.otp
            

        let getUser = await userDbHandler.getUserDetailsByQuery({email: reqBody.email});
        let getInstructor = await instructorDbHandler.getinstructorDetailsByQuery({email: reqBody.email});
        if (getUser.length==0 && getInstructor.length==0 ) {
            log.error('Email does not exist for forget password request');
            responseData.msg = 'Email is not registered with us please register your self';
            return responseHelper.error(res, responseData);
        }
        if (getUser.length!==0){
            let userId = getUser[0]._id;
      
            let getVerification=await verificationDbHandler.getVerificationDetailsByQuery({user_id : userId})
           
            log.info('USER ID ::',userId)
            log.info('USER ID ::',getVerification[0].otp)
          
            let checkOTP = await _compareOTP(otpCode, getVerification[0].otp);
           
            if (!checkOTP) {
                responseData.msg = "Invalid OTP.";
                return responseHelper.error(res, responseData);
            }
    
          //update user email verification status
            let updateObj = {
                email_verified: true
            };
            let updatedUser = await userDbHandler.updateUserDetailsById(userId, updateObj);
            if (!updatedUser) {
                log.info('failed to verify Student email');
                responseData.msg = 'failed to verify email';
                return responseHelper.error(res, responseData);
            }
            log.info('Student email verification status updated successfully', updatedUser);
            responseData.msg = 'your email has been succesfully verified! You Can change password.';
            return responseHelper.success(res, responseData);
        }
        if (getInstructor.length!==0){
            let instructorId = getInstructor[0]._id;
           let getVerification=await InstructorverificationDbHandler.getinstructorVerificationDetailsByQuery({instructor_id : instructorId})
       
            log.info('USER ID ::',instructorId)
            log.info('USER ID ::',getVerification[0].otp)
          
            let checkOTP = await _compareOTP(otpCode, getVerification[0].otp);
           
            if (!checkOTP) {
                responseData.msg = "Invalid OTP.";
                return responseHelper.error(res, responseData);
            }
    
          //update user email verification status
            let updateObj = {
                email_verified: true
            };
            let updatedinstructor = await instructorDbHandler.updateinstructorDetailsById(instructorId, updateObj);
            if (!updatedinstructor) {
                log.info('failed to verify Student email');
                responseData.msg = 'failed to verify email';
                return responseHelper.error(res, responseData);
            }
            log.info('Student email verification status updated successfully', updatedinstructor);
            responseData.msg = 'your email has been succesfully verified! You Can change password.';
            return responseHelper.success(res, responseData);
        }
       
    } catch (error) {
        log.error('failed to process email verification::', error);
        responseData.msg = 'failed to verify Student email';
        return responseHelper.error(res, responseData);
    }
},




    resendEmailVerification: async(req, res) => {
        let reqBody = req.body;
        log.info('Received request for handling resend email verification link:', reqBody);
        let responseData = {};
        let userEmail = reqBody.email;
        try {
            let query = {
                email: userEmail
            };
            //check if user email is present in the database, then onlyy process the request
            let userData = await userDbHandler.getUserDetailsByQuery(query);
            //if no user found, return error
            if (!userData.length) {
                responseData.msg = 'Invalid Email Id';
                return responseHelper.error(res, responseData);
            }
            let verificationType = 'email';
            let emailQuery = {
                user_id: userData[0]._id,
                verification_type: verificationType
            };
            let emailTokenInfo = await verificationDbHandler.getVerificationDetailsByQuery(emailQuery);
            if (!emailTokenInfo.length) {
                log.error('Pre saved email token info not found!');
                responseData.msg = 'Invalid request';
                return responseHelper.error(res, responseData);
            }
            //Allow maximum of 2 resend attempts only
            if (emailTokenInfo[0].attempts >= 2) {
                log.error('maximum resend email attempts');
                responseData.msg = 'maximum resend attempts';
                return responseHelper.error(res, responseData);
            }
            let tokenData = {
                email: userData[0].email,
            };
            //generate new email verification token
            let newEmailVerificationToken = _generateVerificationToken(tokenData, verificationType);
            //send verification email after user successfully created
            //patch email verification templateBody
            let templateBody = {
                type: verificationType,
                token: newEmailVerificationToken,
                name: userData[0].name
            };
            let emailBody = {
                recipientsAddress: userData[0].email,
                subject: 'Resend: A link to verify your email',
                body: templates.emailVerification(templateBody)
            };
            let emailInfo = await emailService.sendEmail(emailBody);
            if (!emailInfo) {
                log.error('failed to resend email verification mail');
                responseData.msg = 'failed to send email verification email';
                return responseHelper.error(res, responseData);
            }
            log.info('new email verification mail sent successfully', emailInfo);
            let updateEmailVerificationObj = {
                token: newEmailVerificationToken,
                attempts: emailTokenInfo[0].attempts + 1
            };
            let updateQuery = {
                _id: emailTokenInfo[0]._id
            };
            let option = {
                upsert: false
            };
            let updatedEmailVerification = await verificationDbHandler.updateVerificationByQuery(updateQuery, updateEmailVerificationObj, option);
            if (!updatedEmailVerification) {
                log.info('failed to update email verification updated successfully in the database', updatedEmailVerification);
            }
            log.info('email verification updated successfully in the database', updatedEmailVerification);
            //update response data
            responseData.msg = 'email verification link has been sent successfully';
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to resend email verification link with error::', error);
            responseData.msg = 'failed to resend verification link';
            return responseHelper.error(res, responseData);
        }
    },

    /**
     * Method to resend otp
     * */
    resendOtp: async(req, res) => {
        let responseData = {};
        let reqObj = req.body;
        let email = (reqObj.email).toLowerCase();
        try {
            let query = { email: email }
            let userData = await userDbHandler.getUserDetailsByQuery(query);
            if (!userData.length) {
                responseData.msg = 'user-email is not registered, please register yourself';
                return responseHelper.error(res, responseData);
            }

            let verificationType = 'email';

            let queryObj = {
                user_id: userData[0]._id,
                verification_type: verificationType
            };
            let verificationInfo = await verificationDbHandler.getVerificationDetailsByQuery(queryObj);
            if (!verificationInfo.length) {
                log.error('Pre saved verification info is not found  in the DB !');
                responseData.msg = 'Invalid request';
                return responseHelper.error(res, responseData);
            }
            ///////////////////////// Allow  unlimited no. of attempts attempts 
            // if (mobileTokenInfo[0].attempts >= 2) {
            //     log.error('maximum resend mobile attempts  ');
            //     responseData.msg = 'maximum resend attempts';
            //     return responseHelper.error(res, responseData);
            // }
            let tokenData = {
                email: userData[0].email,
                name: userData[0].name,
            };

            //generate new mobile verification token
            let verificationToken = _generateVerificationToken(tokenData,verificationType);
            const otpCode = Math.floor(100000 + Math.random() * 900000);

            let templateBody = {
                type: verificationType,
                token: verificationToken,
                name: userData[0].name,
                otp: otpCode
            };

            let emailBody = {
                recipientsAddress: userData[0].email,
                subject: 'resend OTP verification',
                body: templates.otpVerification(templateBody)
            };

            let emailInfo = await emailService.sendEmail(emailBody);
            if(emailInfo) {
                let updateVerificationOtp = {
                    token: verificationToken,
                    otp: otpCode,
                    attempts: verificationInfo[0].attempts + 1
                };
                let updateQuery = {
                    _id: verificationInfo[0]._id
                };
                let option = {
                    upsert: false
                };
                let resendOtpVerification = await verificationDbHandler.updateVerificationByQuery(updateQuery, updateVerificationOtp, option);
                if (!resendOtpVerification) {
                    responseData.msg = 'Failed to update  Otp in the DB.';
                    return responseHelper.error(res, responseData);
                }
                responseData.msg = 'Otp resend successfully in the email , please verify';
                responseData.data = { type: 'email' };
                return responseHelper.success(res, responseData);
            }

            responseData.msg = 'failed resend Otp in the email';
            responseData.data = { type: 'email' };
            return responseHelper.error(res, responseData);

        } catch (error) {
            log.error("failed to resend otp with error ::", error);
            responseData.msg = 'failed to resend Otp';
            return responseHelper.error(res, responseData);
        }
    }
};