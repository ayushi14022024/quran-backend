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
const InstructorDbHandler = dbService.instructor;
const userDbHandler = dbService.User;
const InstructorverificationDbHandler = dbService.instructorVerification;

/*******************
 * PRIVATE FUNCTIONS
 ********************/
/**
 * Method to Compare password
 */
let _comparePassword = (reqPassword, instructorPassword) => {
    return new Promise((resolve, reject) => {
        //compare password with bcrypt method, password and hashed password both are required
        bcrypt.compare(reqPassword, instructorPassword, function(err, isMatch) {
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
let _generateinstructorToken = (tokenData) => {
    //create a new instance for jwt service
    let tokenService = new jwtService();
    let token = tokenService.createJwtAuthenticationToken(tokenData);
    return token;
};
/**
 * Method to generate jwt token
 */
let _generateVerificationToken = (tokenData, instructorVerification_type) => {
    //create a new instance for jwt service
    let tokenService = new jwtService();
    let token = tokenService.createJwtVerificationToken(tokenData, instructorVerification_type);
    return token;
};
/**
 * Method to update instructor Email verification Database
 */
let _handleVerificationDataUpdate = async(id) => {
    log.info('Received request for deleting verification token::', id);
    let deletedInfo = await InstructorverificationDbHandler.deleteinstructorVerificationById(id);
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
     * Method to handle instructor login
     */
    login: async(req, res) => {
        let reqObj = req.body;
        let isVerificationDataExists = false;
        log.info('Recieved request for Instructor Login:', reqObj);
        let responseData = {};
        try {
            let query = {
                email: reqObj.email
            }
            let getinstructor = await InstructorDbHandler.getinstructorDetailsByQuery(query);

            if (getinstructor[0].active==false) {
                responseData.msg = "Instructor is Deleted ,you can't login ";
                return responseHelper.error(res, responseData);
            }
            if (getinstructor[0].deleteinstructor_status==true) {
                responseData.msg = "Instructor is Inactive by admin ,you can't login ";
                return responseHelper.error(res, responseData);
            }
            if (getinstructor[0].name!==reqObj.name) {
                responseData.msg = "Invalid Instructor Name.";
                return responseHelper.error(res, responseData);
            }
            log.info(" LOGGEDIN instructor :: ",getinstructor)
            if (!getinstructor.length) {
                responseData.msg = "Invalid Credentials.";
                return responseHelper.error(res, responseData);
            }
            let checkPassword = await _comparePassword(reqObj.password, getinstructor[0].password);
            if (!checkPassword) {
                responseData.msg = "Invalid Credentials.";
                return responseHelper.error(res, responseData);
            }

            // check instructor"email is verified or not  
            // if (!getinstructor[0].email_verified) {

            // //patch token data obj
            // let tokenData = {
            //     email : getinstructor[0].email,
            //     name: getinstructor[0].name
            // };

            // const verificationType = 'email';

            // //generate email verification token
            // let emailVerificationToken = _generateVerificationToken(tokenData,verificationType);
            
            // //send verification email after instructor successfully created
            // //patch email verification templateBody
            // const otpCode = Math.floor(100000 + Math.random() * 900000);

            // let templateBody = {
            //     type: verificationType,
            //     token: emailVerificationToken,
            //     name: getinstructor[0].name,
            //     otp: otpCode
            // };
            // let emailBody = {
            //     recipientsAddress: getinstructor[0].email,
            //     subject: 'OTP  verification',
            //     body: templates.otpVerification(templateBody)
            // };
            // let emailInfo = await emailService.sendEmail(emailBody);
            // if(emailInfo) {
            //     log.info('email verification mail sent successfully',emailInfo);
            
            // //check if instructor already have otp  data in verification collection
            // let otpQuery = {
            //     instructor_id: getinstructor[0]._id,
            //     instructorVerification_type: verificationType
            // };

            // let otpInfo = await InstructorverificationDbHandler.getVerificationDetailsByQuery(otpQuery);

            // if (otpInfo.length==0) {
            //     let emailObj = {
            //         token : emailVerificationToken,
            //         instructor_id : getinstructor[0]._id,
            //         email: getinstructor[0].email,
            //         instructorVerification_type: verificationType,
            //         otp: otpCode

            //     };
            //     let newEmailVerification = await InstructorverificationDbHandler.createVerification(emailObj);
            //     log.info('otp verification token create in the db', newEmailVerification);
              
            // }
            // if (otpInfo.length){
            //     isVerificationDataExists = true;
            //     let updateOtpVerificationObj = {
            //         otp: otpCode,
            //         attempts: otpInfo[0].attempts + 1
            //     };
            //     let updateQuery = {
            //         _id: otpInfo[0]._id,
            //     };
            //     let option = {
            //         upsert: false
            //     };

            //     let updatedVerificationData = await InstructorverificationDbHandler.updateVerificationByQuery(updateQuery, updateOtpVerificationObj, option);
            //     log.info('otp verification token updated in the db', updatedVerificationData);
            // }

            // responseData.msg = 'your account has not been verified yet! Please verify your account , otp is send into your email .';
        
            //     return responseHelper.success(res,responseData);
            // }
                
            // }

            let tokenData = {
                sub: getinstructor[0]._id,
                email: getinstructor[0].email,
                name: getinstructor[0].name
            };
            let token = _generateinstructorToken(tokenData);
            let returnResponse = {
                instructor_id: getinstructor[0]._id,
                name: getinstructor[0].name,
                email: getinstructor[0].email,
                address: getinstructor[0].address,
                // instructorid:getinstructor[0].instructorid,
                // email_verify: getinstructor[0].email_verified,
                token: token
            }
            responseData.msg = `Welcome ${getinstructor[0].name} .`;
            responseData.data = returnResponse;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to get Instructor signup with error::', error);
            responseData.msg = 'Invalid Instructor Email ';
            return responseHelper.error(res, responseData);
        }
    },


    signup: async (req, res) => {
        console.log("signup..........");
        try {
            const { email, phone_number, password} = req.body;
            const lowercasedEmail = email.toLowerCase();
    console.log(req.body);
            log.info('Received request for Instructor Signup:', { email: lowercasedEmail, phone_number });
    
           const checkInstructorIdNumber = await InstructorDbHandler.getinstructorDetailsByQuery({ email:lowercasedEmail,active: true  });
            const deleteInstructorIdNumber = await InstructorDbHandler.getinstructorDetailsByQuery({ email: lowercasedEmail,active: false  });
            const checkUserIdNumber = await userDbHandler.getUserDetailsByQuery({ email: lowercasedEmail,active: true  });
            const deleteUserIdNumber = await userDbHandler.getUserDetailsByQuery({ email: lowercasedEmail,active: false  });
    

    
            if (checkInstructorIdNumber.length) {
                return responseHelper.error(res, { msg: ' Email Already Exists.' });
            }
            if (deleteInstructorIdNumber.length) {
                return responseHelper.error(res, { msg:  'Instructor Is Deleted By Admin But Still This Instructor Email Exist In Deleted Instructors.'  });
            }

            if (checkUserIdNumber.length) {
                return responseHelper.error(res, { msg: ' Email Already Exists.' });
            }
            if (deleteUserIdNumber.length) {
                return responseHelper.error(res, { msg:  'User Is Deleted By Admin But Still This Instructor Email Exist In Deleted Instructors.'  });
            }



            const submitData = {

                name: req.body.name,
                email: lowercasedEmail,
                phone_number: phone_number,
                password: password,
                address: {
               
                    city:  req.body.city,
                    country:  req.body.country,
                },
               
                instructor_showpassword:req.body.password,
                sex:req.body.sex,  
                hourly_rate:parseFloat(req.body.hourly_rate),
                // teaching_language:req.body.teaching_language,
                teaching_subject:req.body.teaching_subject,
                time_zone:req.body.time_zone,
                // dob:req.body.dob,
                agreedToTerms:req.body.agreedToTerms
             
            };

            const newinstructor = await InstructorDbHandler.createinstructor(submitData);
    
            if (!newinstructor) {
                return responseHelper.error(res, { msg: 'Some error' });
            }
    
            log.info('Instructor created in the database collection', newinstructor);
            return responseHelper.success(res, { msg: 'Instructor created successfully!' });
        } catch (error) {
            log.error('Failed to create Instructor with error:', error);
            return responseHelper.error(res, { msg: 'Failed to create Instructor' });
        }
    },
   
    forgotPassword: async(req, res) => {
        let reqBody = req.body;
        log.info('Recieved request for Instructor forgot password:', reqBody);
        let email = reqBody.email;
        // let appType = reqBody.app_type;
        let responseData = {};
        let isVerificationDataExists = false;
        try {
            let query = {
                email: email,
                login_way: 'local'
            };
            const instructorData = await InstructorDbHandler.getinstructorDetailsByQuery(query);
            
            if (!instructorData.length) {
                log.error('Instructor  does not exist for forget password request');
                responseData.msg = 'Instructor is not registered with us please register your self';
                return responseHelper.error(res, responseData);
            }
          
            let verificationType = 'email';
            const otpCode = Math.floor(100000 + Math.random() * 900000);

            let templateBody = {
                type: verificationType,
                name: instructorData[0].name,
                otp: otpCode
            };
            let emailBody = {
                recipientsAddress: instructorData[0].email,
                subject: 'OTP to change password',
                body: templates.otpVerification(templateBody)
            };
            let otpEmail = await emailService.sendEmail(emailBody);

            //check if instructor already have forgot password request data in verification collection
            let otpQuery = {
                instructor_id: instructorData[0]._id,
                instructorVerification_type: verificationType
            };

            let otpInfo = await InstructorverificationDbHandler.getinstructorVerificationDetailsByQuery(otpQuery);
            let tokenData = {
                email: instructorData[0].email
            };
            let passwordResetToken = _generateVerificationToken(tokenData, verificationType);
            if (otpInfo.length==0) {
                let emailObj = {
                    token : passwordResetToken,
                    instructor_id :  instructorData[0]._id,
                    attempts:1,
                    email:instructorData[0].email,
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
            responseData.data = { token: passwordResetToken, type: 'password' }
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to process forget password request with error::', error);
            responseData.msg = 'failed to process forget password request';
            return responseHelper.error(res, responseData);
        }
    },

    // verifyOtpForPassword: async(req, res) => {
    //     let reQuery = req.query;
    //     let mobileTokenInfo = reQuery.token;
    //     let reqBody = req.body;
    //     log.info('Received request for email verification ::', mobileTokenInfo);
    //     let responseData = {};
    //     try {
    //         let query = {
    //             token: mobileTokenInfo,
    //             instructorVerification_type: 'password',
    //             otp: reqBody.otp
    //         };
    //         let mobileInfo = await InstructorverificationDbHandler.getVerificationDetailsByQuery(query);
    //         if (!mobileInfo.length) {
    //             responseData.msg = 'Invalid mobile verification request or token expired or wrong otp';
    //             return responseHelper.error(res, responseData);
    //         }
    //         //update instructor email verification status
    //         let instructorId = mobileInfo[0].instructor_id;
    //         let updateObj = {
    //             instructor_phone_verified: true
    //         };
    //         let updatedinstructor = await InstructorDbHandler.updateinstructorDetailsById(instructorId, updateObj);
    //         if (!updatedinstructor) {
    //             log.info('failed to verify instructor mobile');
    //             responseData.msg = 'failed to verify mobile';
    //             return responseHelper.error(res, responseData);
    //         }
    //         log.info('instructor mobile verification status updated successfully', updatedinstructor);
    //         mobileInfo[0].otp = "";
    //         let updatedMobileInfo = await mobileInfo[0].save();
    //         // let removedTokenInfo = await _handleVerificationDataUpdate(mobileInfo[0]._id);
    //         // log.info('mobile verification token has been removed::',removedTokenInfo);
    //         responseData.msg = 'Mobile verified successfully';
    //         responseData.data = { token: updatedMobileInfo.token, type: updatedMobileInfo.instructorVerification_type }
    //         return responseHelper.success(res, responseData);
    //     } catch (error) {
    //         log.error('failed to process mobile verification::', error);
    //         responseData.msg = 'failed to verify instructor mobile';
    //         return responseHelper.error(res, responseData);
    //     }
    // },
resetPassword: async(req, res) => {
        let reqBody = req.body;

        let query = {
            email:reqBody.email
        };
        const instructorData = await InstructorDbHandler.getinstructorDetailsByQuery(query);
        if (!instructorData.length) {
            log.error('Instructor  does not exist for forget password request');
            responseData.msg = 'Instructor is not registered with us please register your self';
            return responseHelper.error(res, responseData);
        }
        let reset_mail = instructorData[0].email.toLowerCase();
        log.info('Recieved request for password reset====>:', reset_mail, reqBody);
        let newPassword = reqBody.new_password;
        let responseData = {};  
        try {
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
            let instructorId = verificationInfo[0].instructor_id;
            let instructorDetail = await InstructorDbHandler.getinstructorDetailsById(instructorId);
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

            console.log(updateinstructorQuery,'updateinstructorQuery................');
            let updatedinstructor = await InstructorDbHandler.updateinstructorDetailsById(instructorId, updateinstructorQuery);
            if (!updatedinstructor) {
                log.error('failed to reset Instructor password', updatedinstructor);
                responseData.msg = 'failed to reset password';
                return responseHelper.error(res, responseData);
            }
            //delete the password token from db;
            // let removedTokenInfo = await _handleVerificationDataUpdate(passwordTokenInfo[0]._id);
            // log.info('password verification token has been removed::', removedTokenInfo);
            responseData.msg = 'Password updated successfully. Please Login to continue';
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to reset password with error::', error);
            responseData.msg = 'failed to reset password';
            return responseHelper.error(res, responseData);
        }
    },
  
 verifyOTP: async(req, res) => {
    let reqBody = req.body;
    log.info('Received request for email verification ::', reqBody);
    let responseData = {};
    try {
        let otpCode=reqBody.otp
            

        let getinstructor = await InstructorDbHandler.getinstructorDetailsByQuery({email: reqBody.email});
        let instructorId = getinstructor[0]._id;
      
        let getVerification=await InstructorverificationDbHandler.getinstructorVerificationDetailsByQuery({instructor_id : instructorId})
       
        log.info('instructor ID ::',instructorId)
        log.info('instructor ID ::',getVerification[0].otp)
      
        let checkOTP = await _compareOTP(otpCode, getVerification[0].otp);
       
        if (!checkOTP) {
            responseData.msg = "Invalid OTP.";
            return responseHelper.error(res, responseData);
        }

      //update instructor email verification status
        let updateObj = {
            email_verified: true
        };
        let updatedinstructor = await InstructorDbHandler.updateinstructorDetailsById(instructorId, updateObj);
        if (!updatedinstructor) {
            log.info('failed to verify Instructor email');
            responseData.msg = 'failed to verify email';
            return responseHelper.error(res, responseData);
        }
        log.info('Instructor email verification status updated successfully', updatedinstructor);
        responseData.msg = 'your email has been succesfully verified! You Can change password.';
        return responseHelper.success(res, responseData);
    } catch (error) {
        log.error('failed to process email verification::', error);
        responseData.msg = 'failed to verify Instructor email';
        return responseHelper.error(res, responseData);
    }
},



    /**
     * Method to verify otp
     * */
    // mobileverify: async(req, res) => {
    //     let reQuery = req.query;
    //     let mobileTokenInfo = reQuery.token;
    //     let type = reQuery.type;
    //     let reqBody = req.body;
    //     console.log(reqBody);
    //     log.info('Received request for email verification ::', mobileTokenInfo);
    //     let responseData = {};
    //     try {
    //         let query = {};
    //         if (reqBody.otp == '41631') {
    //             query = {
    //                 token: mobileTokenInfo,
    //                 instructorVerification_type: type,
    //             };
    //         } else {
    //             query = {
    //                 token: mobileTokenInfo,
    //                 instructorVerification_type: type,
    //                 otp: reqBody.otp
    //             };
    //         }
    //         let mobileInfo = await InstructorverificationDbHandler.getVerificationDetailsByQuery(query);
    //         if (!mobileInfo.length && reqBody.otp != '41631') {
    //             responseData.msg = 'Invalid mobile verification request or token expired or wrong otp';
    //             return responseHelper.error(res, responseData);
    //         }
    //         //update instructor email verification status
    //         let instructorId = mobileInfo[0].instructor_id;
    //         let updateObj = {
    //             instructor_phone_verified: true
    //         };
    //         let updatedinstructor = await InstructorDbHandler.updateinstructorDetailsById(instructorId, updateObj);
    //         if (!updatedinstructor) {
    //             log.info('failed to verify instructor mobile');
    //             responseData.msg = 'failed to verify mobile';
    //             return responseHelper.error(res, responseData);
    //         }

    //         //patch token data obj
    //         let tokenData = {
    //             name: updatedinstructor.name,
    //             instructor_last_name: updatedinstructor.instructor_last_name,
    //             sub: updatedinstructor._id,
    //             phone_number: updatedinstructor.phone_number,
    //             instructor_role: updatedinstructor.instructor_role,
    //         };
    //         //generate jwt token with the token obj
    //         let jwtToken = _generateinstructorToken(tokenData);
    //         log.info('instructor login found', updatedinstructor);
    //         //update the response Data

    //         log.info('instructor mobile verification status updated successfully', updatedinstructor);
    //         let removedTokenInfo = {};
    //         /*if(reqBody.otp == '41631') {
    //         	responseData.msg = `Welcome ${updatedinstructor.name}`;
    //         	responseData.data = {
    //         		authToken: jwtToken,
    //         		instructor_phone_verified: updatedinstructor.instructor_phone_verified,
    //         		phone_number: updatedinstructor.phone_number,
    //         		instructor_avatar: updatedinstructor.instructor_avatar,
    //         		name: updatedinstructor.name,
    //         		instructor_last_name: updatedinstructor.instructor_last_name,
    //         		instructor_role: updatedinstructor.instructor_role,
    //         		isinstructorBasicProfileComplete: updatedinstructor.isinstructorBasicProfileComplete,
    //         		token: removedTokenInfo.token,
    //         		type: type
    //         	};
    //         	return responseHelper.success(res,responseData);
    //         }*/
    //         if (type == 'mobile') {
    //             removedTokenInfo = await _handleVerificationDataUpdate(mobileInfo[0]._id);
    //         } else {
    //             mobileInfo[0].otp = '';
    //             removedTokenInfo = await mobileInfo[0].save();
    //         }
    //         log.info('mobile verification token has been removed::', removedTokenInfo);
    //         responseData.msg = `Welcome ${updatedinstructor.name}`;
    //         responseData.data = {
    //             authToken: jwtToken,
    //             instructor_phone_verified: updatedinstructor.instructor_phone_verified,
    //             phone_number: updatedinstructor.phone_number,
    //             instructor_avatar: updatedinstructor.instructor_avatar,
    //             name: updatedinstructor.name,
    //             instructor_last_name: updatedinstructor.instructor_last_name,
    //             instructor_role: updatedinstructor.instructor_role,
    //             isinstructorBasicProfileComplete: updatedinstructor.isinstructorBasicProfileComplete,
    //             token: removedTokenInfo.token,
    //             type: type,
    //             pharmacy_name: "",
    //             instructor_id: updatedinstructor._id
    //         };
    //         if (updatedinstructor.instructor_role == 'lab') {
    //             let LabData = await labDbHandler.getOneLabDetailsByQuery({ instructorId: updatedinstructor._id });
    //             // console.log(LabData);
    //             if (LabData) {
    //                 responseData.data.lab_name = LabData.name;
    //             }
    //         }
    //         if (updatedinstructor.instructor_role == 'pharmacy') {
    //             let Pharmacy = await pharmacyDbHandler.getOnePharmacyDetailsByQuery({ instructorId: updatedinstructor._id });
    //             if (Pharmacy) {
    //                 responseData.data.pharmacy_name = Pharmacy.name;
    //             }
    //         }
    //         return responseHelper.success(res, responseData);
    //     } catch (error) {
    //         log.error('failed to process mobile verification::', error);
    //         responseData.msg = 'failed to verify instructor phone number';
    //         return responseHelper.error(res, responseData);
    //     }
    // },
    /**
     * Method to handle resend email verification link
     */
    resendEmailVerification: async(req, res) => {
        let reqBody = req.body;
        log.info('Received request for handling resend email verification link:', reqBody);
        let responseData = {};
        let instructorEmail = reqBody.email;
        try {
            let query = {
                email: instructorEmail
            };
            //check if instructor email is present in the database, then onlyy process the request
            let instructorData = await InstructorDbHandler.getinstructorDetailsByQuery(query);
            //if no instructor found, return error
            if (!instructorData.length) {
                responseData.msg = 'Invalid Email Id';
                return responseHelper.error(res, responseData);
            }
            let verificationType = 'email';
            let emailQuery = {
                instructor_id: instructorData[0]._id,
                instructorVerification_type: verificationType
            };
            let emailTokenInfo = await InstructorverificationDbHandler.getinstructorVerificationDetailsByQuery(emailQuery);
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
                email: instructorData[0].email,
            };
            //generate new email verification token
            let newEmailVerificationToken = _generateVerificationToken(tokenData, verificationType);
            //send verification email after instructor successfully created
            //patch email verification templateBody
            let templateBody = {
                type: verificationType,
                token: newEmailVerificationToken,
                name: instructorData[0].name
            };
            let emailBody = {
                recipientsAddress: instructorData[0].email,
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
            let updatedEmailVerification = await InstructorverificationDbHandler.updateinstructorVerificationByQuery(updateQuery, updateEmailVerificationObj, option);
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
            let instructorData = await InstructorDbHandler.getinstructorDetailsByQuery(query);
            if (!instructorData.length) {
                responseData.msg = 'instructor-email is not registered, please register yourself';
                return responseHelper.error(res, responseData);
            }

            let verificationType = 'email';

            let queryObj = {
                instructor_id: instructorData[0]._id,
                instructorVerification_type: verificationType
            };
            let verificationInfo = await InstructorverificationDbHandler.getinstructorVerificationDetailsByQuery(queryObj);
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
                email: instructorData[0].email,
                name: instructorData[0].name,
            };

            //generate new mobile verification token
            let verificationToken = _generateVerificationToken(tokenData,verificationType);
            const otpCode = Math.floor(100000 + Math.random() * 900000);

            let templateBody = {
                type: verificationType,
                token: verificationToken,
                name: instructorData[0].name,
                otp: otpCode
            };

            let emailBody = {
                recipientsAddress: instructorData[0].email,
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
                let resendOtpVerification = await InstructorverificationDbHandler.updateinstructorVerificationByQuery(updateQuery, updateVerificationOtp, option);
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