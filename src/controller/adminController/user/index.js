'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminUserController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const config = require('../../../config/environments');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const { query } = require('express');
const userDbHandler = dbService.User;
const instructorDbHandler = dbService.instructor;
// const verificationDbHandler = dbService.Verification;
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
// let _handleVerificationDataUpdate = async(id) => {
//     log.info('Received request for deleting verification token::', id);
//     let deletedInfo = await verificationDbHandler.deleteVerificationById(id);
//     return deletedInfo;
// };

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



    getAlluser: async (req, res) => {
        let responseData = {};
        try {
            const query={
                active:true
            }
            let getUserList = await userDbHandler.getUserDetailsByQuery(query, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getUserList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },

    getAllDeletedUser: async (req, res) => {
        let responseData = {};
        try {
            const query={
                deleteuser_status:true,
                active:true
            }
            let getUserList = await userDbHandler.getUserDetailsByQuery(query, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getUserList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    /**
     * Method to get User Profilr
     */
    getSingleUser: async(req, res) => {
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Student Profile for Student:', user);
        let responseData = {};
        try {
            console.log(req.params._id,"id......");
            let userData = await userDbHandler.getUserDetailsById(id, {password: 0});
            if(!userData){
                responseData.msg = `Student profile does not exist .`;
                return responseHelper.success(res, responseData);
            }
            responseData.msg = `Data Fetched Successfully .`;
            responseData.data = userData;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to get Student signup with error::', error);
            responseData.msg = 'failed to get Student Profile';
            return responseHelper.error(res, responseData);
        }
    },


    addUserProfile: async (req, res) => {
        try {
            const { email, phone_number, password} = req.body;
            const lowercasedEmail = email.toLowerCase();
    console.log(req.body);
            log.info('Received request for Student Signup:', { email: lowercasedEmail, phone_number });
    
            // const undeleteuserquery = { active: true };
            // const deleteuserquery = { active: false };
    
            // const getUserList = await userDbHandler.getUserDetailsByQuery( { email: lowercasedEmail,active: true });
            // const DeleteUserEmail = await userDbHandler.getUserDetailsByQuery( { email: lowercasedEmail,active: false });
            // const deletedPhoneNumber = await userDbHandler.getUserDetailsByQuery({ phone_number: phone_number.toLowerCase() ,active: false });
            // const checkPhoneNumber = await userDbHandler.getUserDetailsByQuery({ phone_number: phone_number.toLowerCase(),active: true  });
            const checkStudentIdNumber = await userDbHandler.getUserDetailsByQuery({ email: lowercasedEmail,active: true  });
            const deleteStudentIdNumber = await userDbHandler.getUserDetailsByQuery({ email: lowercasedEmail,active: false  });
            const checkInstructorIdNumber = await instructorDbHandler.getinstructorDetailsByQuery({ email: lowercasedEmail,active: true  });
            const deleteInstructorIdNumber = await instructorDbHandler.getinstructorDetailsByQuery({ email: lowercasedEmail,active: false  });
    
        
            if (checkStudentIdNumber.length) {
                return responseHelper.error(res, { msg: ' Email Already Exists.' });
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

    console.log(req.body.hourly_rate);
            const submitData = {
                userid: req.body.userid,
                name: req.body.name,
                email: lowercasedEmail,
                phone_number: phone_number,
                password: password,
                address: {
                
                    city:  req.body.city,
                  
                    country:  req.body.country,
                },
                hourly_rate:req.body.hourly_rate,
                user_showpassword:req.body.password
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
    
    
    /**
     *  Method to update Profile
     */
    
    updateUserProfile: async(req, res) => {
        let reqObj = req.body; 
        // let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Student Profile update:', reqObj);
        let responseData = {};
        try {
            // let userData = await userDbHandler.getUserDetailsById(id, {password: 0});
            let userData = await userDbHandler.getUserActiveInactiveDetailsById(id);
            
            if (!userData) {
                responseData.msg = 'Invalid Student.';
                return responseHelper.error(res, responseData);
            }
        
            let checkPhoneNumber = await userDbHandler.getUserDetailsByQuery({ phone_number: reqObj.phone_number });
            let checkUsername = await userDbHandler.getUserDetailsByQuery({ name: reqObj.name });
            let checkStudentEmail = await userDbHandler.getUserDetailsByQuery({ email: reqObj.email });
            let checkInstructorEmail = await instructorDbHandler.getinstructorDetailsByQuery({ email: reqObj.email });
            // if (checkPhoneNumber.length && checkPhoneNumber[0]._id != id) {
            //     responseData.msg = 'Phone Number Already Exist .';
            //     return responseHelper.error(res, responseData);
            // }
            // if (checkUsername.length && checkUsername[0]._id != id) {
            //     responseData.msg = 'Student Name Already Exist .';
            //     return responseHelper.error(res, responseData);
            // }
          if (checkStudentEmail.length && checkStudentEmail[0]._id != id) {
                responseData.msg = ' Email Already Exist .';
                return responseHelper.error(res, responseData);
            }
            if (checkInstructorEmail.length && checkInstructorEmail[0]._id != id) {
                responseData.msg = ' Email Already Exist .';
                return responseHelper.error(res, responseData);
            }
          

            let updatedObj = {
                name: reqObj.name,
                phone_number: reqObj.phone_number,
                // hourly_rate: reqObj.hourly_rate,
                time_zone: reqObj.time_zone,
                // dob: reqObj.dob,
                learnning_subject: reqObj.learnning_subject,
                // learnning_language: reqObj.learnning_language,
                tutor_sex: reqObj.tutor_sex,
                sex: reqObj.sex,
                email: reqObj.email,
                address: {
                    city: reqObj.city,
                    country: reqObj.country,
                },
            }


            if (req.body.password) {
                let encryptedPassword = await _encryptPassword(req.body.password);
                updatedObj.password = encryptedPassword;
                updatedObj.user_showpassword = req.body.password;
            }
            if (req.body.dob) updatedObj.dob = req.body.dob;
            if (req.body.learnning_language) updatedObj.learnning_language = req.body.learnning_language;
            if (req.files && req.files.profile_pic) {
                updatedObj.profile_pic = req.files.profile_pic[0].location;
            }
            console.log(updatedObj,"updatedObj user...........");
            let updateProfile = await userDbHandler.updateUserDetailsById(id, updatedObj);
            responseData.msg = `Student updated sucessfully.`;
            return responseHelper.success(res, responseData);

        
          
        } catch (error) {
            log.error('failed to get Student create with error::', error);
            responseData.msg = 'failed to update Student ';
            return responseHelper.error(res, responseData);
        }
    },

    deleteUserAccount : async (req,res) =>{
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.user);
        let responseData = {};
        try {
            let userData = await userDbHandler.getUserActiveInactiveDetailsById(id);
           
            if(!userData) {
                responseData.msg = `Student account does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let updatedObj = {
                deleteuser_status: true
            } 
             await userDbHandler.updateUserDetailsById(id, updatedObj);
    
            responseData.msg = ` Student Account InActive sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    },
    restoreUserAccount : async (req,res) =>{
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.user);
        let responseData = {};
        try {
            let userData = await userDbHandler.getUserActiveInactiveDetailsById(id);
           
            if(!userData) {
                responseData.msg = `Student account does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let updatedObj = {
                deleteuser_status: false
            }
             await userDbHandler.updateUserDetailsById(id, updatedObj);
    
            responseData.msg = ` Student Account Active sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    }
};