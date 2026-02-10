'use strict';
const logger = require('../../../services/logger');
const log = new logger('admininstructorController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const config = require('../../../config/environments');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const { query } = require('express');
const instructorDbHandler = dbService.instructor;
const userDbHandler = dbService.User;
// const verificationDbHandler = dbService.Verification;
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
let _generateVerificationToken = (tokenData, verification_type) => {
    //create a new instance for jwt service
    let tokenService = new jwtService();
    let token = tokenService.createJwtVerificationToken(tokenData, verification_type);
    return token;
};
/**
 * Method to update instructor Email verification Database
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



    getAllinstructor: async (req, res) => {
        let responseData = {};
        try {
            const query={
                active:true
            }
            let getinstructorList = await instructorDbHandler.getinstructorDetailsByQuery(query, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getinstructorList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
  

    getAllDeletedinstructor: async (req, res) => {
        let responseData = {};
        try {
            const query={
                deleteinstructor_status:true,
                active:true
            }
            let getinstructorList = await instructorDbHandler.getinstructorDetailsByQuery(query, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getinstructorList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    /**
     * Method to get instructor Profilr
     */
    getSingleinstructor: async(req, res) => {
        let instructor = req.instructor;
        let id = req.params._id;
        log.info('Recieved request for Instructor Profile for Instructor:', instructor);
        let responseData = {};
        try {
            let instructorData = await instructorDbHandler.getinstructorDetailsById(id, {password: 0});
            if(!instructorData){
                responseData.msg = `Teacher profile does not exist .`;
                return responseHelper.success(res, responseData);
            }
            responseData.msg = `Data Fetched Successfully .`;
            responseData.data = instructorData;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to get Instructor signup with error::', error);
            responseData.msg = 'failed to get Teacher login';
            return responseHelper.error(res, responseData);
        }
    },


    addinstructorProfile: async (req, res) => {
        try {
            const { email, phone_number, password} = req.body;
            const lowercasedEmail = email.toLowerCase();

            log.info('Received request for Instructor Signup:', { email: lowercasedEmail, phone_number });
    
            // const undeleteinstructorquery = { active: true };
            // const deleteinstructorquery = { active: false };
    
            // const getinstructorList = await instructorDbHandler.getinstructorDetailsByQuery( { email: lowercasedEmail,active: true });
            // const DeleteinstructorEmail = await instructorDbHandler.getinstructorDetailsByQuery( { email: lowercasedEmail,active: false });
            // const deletedPhoneNumber = await instructorDbHandler.getinstructorDetailsByQuery({ phone_number: phone_number.toLowerCase() ,active: false });
            // const checkPhoneNumber = await instructorDbHandler.getinstructorDetailsByQuery({ phone_number: phone_number.toLowerCase(),active: true  });
            const checkInstructorIdNumber = await instructorDbHandler.getinstructorDetailsByQuery({ email: lowercasedEmail,active: true  });
            const deleteInstructorIdNumber = await instructorDbHandler.getinstructorDetailsByQuery({ email: lowercasedEmail,active: false  });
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
                instructorid: req.body.instructorid,
                name: req.body.name,
                email: lowercasedEmail,
                phone_number: phone_number,
                password: password,
                address: {
                  
                    city:  req.body.city,
                    country:  req.body.country,
                },
                // hourly_rate:req.body.hourly_rate,
                instructor_showpassword:req.body.password
            };

            const newinstructor = await instructorDbHandler.createinstructor(submitData);
    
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
    
    
    /**
     *  Method to update Profile
     */
   
    
 
    // updateInstructorProfile: async (req, res) => {
    //     console.log(req,"req.............");
    //     console.log(req.body,"body............");
    //     console.log(req.body.ijazah,"body............");
    //     console.log(req.files,"files............");
    //     let reqObj = req.body; 
    //     let instructor = req.instructor;
    //     let id = req.params._id;
    //     let responseData = {};
      
    //     try {
    //       let instructorData = await instructorDbHandler.getinstructorActiveInactiveDetailsById(id);
          
    //       if (!instructorData) {
    //         responseData.msg = 'Invalid Instructor.';
    //         return responseHelper.error(res, responseData);
    //       }
          
    //       let checkInstructorId = await instructorDbHandler.getinstructorDetailsByQuery({ email: reqObj.email });
    //       let checkUserId = await userDbHandler.getUserDetailsByQuery({ email: reqObj.email });
      
    //       if (checkInstructorId.length && checkInstructorId[0]._id != id) {
    //         responseData.msg = 'Email Already Exist.';
    //         return responseHelper.error(res, responseData);
    //       }
    //       if (checkUserId.length && checkUserId[0]._id != id) {
    //         responseData.msg = 'Email Already Exist.';
    //         return responseHelper.error(res, responseData);
    //       }
      
    //       let updatedObj = {
    //         name: reqObj.name,
    //         phone_number: reqObj.phone_number,
    //         time_zone: reqObj.time_zone,
    //         teaching_subject: reqObj.teaching_subject,
    //         sex: reqObj.sex,
    //         email: reqObj.email,
    //         address: {
    //           city: reqObj.city,
    //           country: reqObj.country,
    //         },
    //         employee_history: reqObj.employee_history,
    //         certification: reqObj.certification,
    //         ijazah: reqObj.ijazah
    //       };
      
    //       if (req.body.password) {
    //         let encryptedPassword = await _encryptPassword(req.body.password);
    //         updatedObj.password = encryptedPassword;
    //         updatedObj.instructor_showpassword = req.body.password;
    //       }
      
    //       if (reqObj.fiqh) updatedObj.fiqh = reqObj.fiqh;
    //       if (reqObj.sect) updatedObj.sect = reqObj.sect;
      
    //       if (req.files && req.files.upload_pic) {
    //         updatedObj.upload_pic = req.files.upload_pic[0].location;
    //       }
    //       if (req.files && req.files.upload_video) {
    //         updatedObj.upload_video = req.files.upload_video[0].location;
    //       }
    //       if (req.files && req.files.upload_recitation) {
    //         updatedObj.upload_recitation = req.files.upload_recitation[0].location;
    //       }
      
    //       // Handle ijazah_document
    //       if (req.files && req.files.ijazah_document) {
    //         req.files.ijazah_document.forEach((file, index) => {
    //           // Assuming reqObj.ijazah is an array and matches the length/order of files
    //           if (updatedObj.ijazah[index]) {
    //             updatedObj.ijazah[index].ijazah_document = file.location;
    //           }
    //         });
    //       }
      
    //       let updateProfile = await instructorDbHandler.updateinstructorDetailsById(id, updatedObj);
    //       responseData.msg = `Instructor updated successfully.`;
    //       return responseHelper.success(res, responseData);
      
    //     } catch (error) {
    //       log.error('Failed to update Instructor profile with error:', error);
    //       responseData.msg = 'Failed to update Instructor';
    //       return responseHelper.error(res, responseData);
    //     }
    //   },
      

    updateInstructorProfile: async (req, res) => {

    
        let reqObj = req.body; 
        let instructor = req.instructor;
        let id = req.params._id;
        let responseData = {};
    
        try {
            let instructorData = await instructorDbHandler.getinstructorActiveInactiveDetailsById(id);
            
            if (!instructorData) {
                responseData.msg = 'Invalid Teacher.';
                return responseHelper.error(res, responseData);
            }
            
            let checkInstructorId = await instructorDbHandler.getinstructorDetailsByQuery({ email: reqObj.email });
            let checkUserId = await userDbHandler.getUserDetailsByQuery({ email: reqObj.email });
    
            if (checkInstructorId.length && checkInstructorId[0]._id != id) {
                responseData.msg = 'Email Already Exist.';
                return responseHelper.error(res, responseData);
            }
            if (checkUserId.length && checkUserId[0]._id != id) {
                responseData.msg = 'Email Already Exist.';
                return responseHelper.error(res, responseData);
            }
    
            const ijazahDocumentalldata=[];
            let ijazahDocumentdata = "";
            if (req.files.ijazah_document) {
                const ijazahDocumentFiles = req.files.ijazah_document;
                ijazahDocumentdata = ijazahDocumentFiles.map(file => ijazahDocumentalldata.push(file.location));
            }
        
            let ijazahDocumentbodydata = [];
            let ijazahDocumentbodydatastring = '';
            if (Array.isArray(req.body.ijazah_document)) {
                ijazahDocumentbodydata = req.body.ijazah_document.map(link => ijazahDocumentalldata.push(link));
            }
            if (typeof req.body.ijazah_document === 'string') {
                ijazahDocumentbodydatastring = ijazahDocumentalldata.push(req.body.ijazah_document);
            }

            
            let updatedObj = {
                name: reqObj.name,
                phone_number: reqObj.phone_number,
                time_zone: reqObj.time_zone,
                teaching_subject: reqObj.teaching_subject,
                sex: reqObj.sex,
                email: reqObj.email,
                address: {
                    city: reqObj.city,
                    country: reqObj.country,
                },
                employee_history: reqObj.employee_history,
                certification: reqObj.certification,
                ijazah_title: reqObj.ijazah_title,
                ijazah_date: reqObj.ijazah_date,
                ijazah_details: reqObj.ijazah_details,
                hourly_rate:parseFloat(reqObj.hourly_rate),
                // teaching_language:reqObj.teaching_language,
                // dob:reqObj.dob,
                // ijazah: reqObj.ijazah.map((ijazah, index) => ({
                //     ...ijazah,
                //     ijazah_document: req.files.ijazah_document && req.files.ijazah_document[index] 
                //                      ? req.files.ijazah_document[index].location 
                //                      : ijazah.ijazah_document,
                // }))
            };
    
            if (req.body.password) {
                let encryptedPassword = await _encryptPassword(req.body.password);
                updatedObj.password = encryptedPassword;
                updatedObj.instructor_showpassword = req.body.password;
            }
    
            if (reqObj.fiqh) updatedObj.fiqh = reqObj.fiqh;
            if (reqObj.about) updatedObj.about = reqObj.about;
            if (reqObj.landmark) updatedObj.landmark = reqObj.landmark;
            if (reqObj.sect) updatedObj.sect = reqObj.sect;
            if (reqObj.teaching_language) updatedObj.teaching_language = reqObj.teaching_language;
            if (reqObj.dob) updatedObj.dob = reqObj.dob;
            if (req.files && req.files.upload_pic) {
                updatedObj.upload_pic = req.files.upload_pic[0].location;
            }
            if (req.files && req.files.upload_video) {
                updatedObj.upload_video = req.files.upload_video[0].location;
            }
            if (req.files && req.files.upload_recitation) {
                updatedObj.upload_recitation = req.files.upload_recitation[0].location;
            }
          if (req.files && req.files.ijazah_document) {
                updatedObj.ijazah_document = ijazahDocumentalldata;
            }

     
            let updateProfile = await instructorDbHandler.updateinstructorDetailsById(id, updatedObj);
            responseData.msg = `Teacher updated successfully.`;
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('Failed to update Instructor profile with error:', error);
            responseData.msg = 'Failed to update Teacher';
            return responseHelper.error(res, responseData);
        }
    },
    
 

    
    deleteinstructorAccount : async (req,res) =>{
        let instructor = req.instructor;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.instructor);
        let responseData = {};
        try {
            let instructorData = await instructorDbHandler.getinstructorActiveInactiveDetailsById(id);
           
            if(!instructorData) {
                responseData.msg = `Teacher account does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let updatedObj = {
                deleteinstructor_status: true
            } 
             await instructorDbHandler.updateinstructorDetailsById(id, updatedObj);
    
            responseData.msg = ` Teacher Account InActive sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    },
    restoreinstructorAccount : async (req,res) =>{
        let instructor = req.instructor;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.instructor);
        let responseData = {};
        try {
            let instructorData = await instructorDbHandler.getinstructorActiveInactiveDetailsById(id);
           
            if(!instructorData) {
                responseData.msg = `Teacher account does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let updatedObj = {
                deleteinstructor_status: false
            }
             await instructorDbHandler.updateinstructorDetailsById(id, updatedObj);
    
            responseData.msg = ` Teacher Account Active sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    },
    getAllActiveUndeleteinstructor: async (req, res) => {
        let responseData = {};
        try {
            const query={
                active:true,
                deleteinstructor_status: false
            }
            let getinstructorList = await instructorDbHandler.getinstructorDetailsByQuery(query, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getinstructorList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
};