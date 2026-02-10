'use strict';
const logger = require('../../../services/logger');
const log = new logger('instructorInfoController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const config = require('../../../config/environments');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const instructorDBHandler = dbService.instructor;
const InstructorScheduleDbHandler = dbService.schedule;
const userDbHandler = dbService.User;
const instructorverificationDbHandler = dbService.instructorVerification;
const trainingvideoDbHandler = dbService.trainingvideo;
const recordingvideoDbHandler = dbService.Recordingvideo;
const multerService = require('../../../services/multer');
const { query } = require('express');
const InviterequestDbHandler = dbService.Invite;
const CourseDbHandler = dbService.Course;
const paymentModel = dbService.payment;
const stripe = require('stripe')('');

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
    let deletedInfo = await instructorverificationDbHandler.deleteVerificationById(id);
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

// Utility function to convert 12-hour time to 24-hour time
function convertTo24Hour(time) {
    const [timePart, modifier] = time.split(' ');
    let [hours, minutes] = timePart.split(':');

    if (hours === '12') {
        hours = '00';
    }

    if (modifier === 'PM') {
        hours = parseInt(hours, 10) + 12;
    }

    return `${hours}:${minutes}`;
};

function convertTo24HourFormat(time) {
    const [timePart, modifier] = time.split(' ');
    let [hours, minutes] = timePart.split(':');

    if (hours === '12') {
        hours = '00';
    }

    if (modifier === 'PM') {
        hours = parseInt(hours, 10) + 12;
    }

    return `${hours}:${minutes}`;
}
/**************************
 * END OF PRIVATE FUNCTIONS
 **************************/
module.exports = {
    /**
     * Method to get instructor Profilr
     */
    getProfile: async(req, res) => {
        let instructor = req.instructor;
        let id = instructor.sub;
        log.info('Recieved request for instructor Profile for instructor:', instructor);
        let responseData = {};
        try {
            // let instructorData = await instructorDBHandler.getinstructorDetailsById(id, {password: 0});
            let instructorData = await instructorDBHandler.getinstructorDetailsById(id);
            if(!instructorData){
                responseData.msg = `instructor profile does not exist .`;
                return responseHelper.success(res, responseData);
            } else {
                var uData = {...instructorData._doc};
                var tempAdd = uData.address;
                uData.fullAddress = "";
                for(let addKey in tempAdd){
                    uData.fullAddress = uData.fullAddress+tempAdd[addKey]+" ";
                }
                
            }
            responseData.msg = `Data Fetched Successfully .`;

            responseData.data = uData;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to get instructor signup with error::', error);
            responseData.msg = 'failed to get instructor login';
            return responseHelper.error(res, responseData);
        }
    },

    getAllinstructor: async (req, res) => {
       
        let responseData = {};
        try {
            const query={
                active:true,
                deleteinstructor_status:false
            }
            let getinstructorList = await instructorDBHandler.getinstructorDetailsByQuery(query, { admin_password: 0 });
            
            responseData.msg = "Data fetched successfully.";
            responseData.data = getinstructorList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    
   
   
   
   
    getAllinstructorWithTotalSession: async (req, res) => {
        let responseData = {};
        try {
            const query = {
                active: true,
                deleteinstructor_status: false
            };
    
            // Get list of instructors
            let instructors = await instructorDBHandler.getinstructorDetailsByQuery(query, { admin_password: 0 });
    
            // Get list of schedules
            let schedules = await InstructorScheduleDbHandler.getscheduleDetailsByQuery({});
          
    
            // Calculate total schedules per instructor
            const totalSchedulesPerInstructor = {};
            schedules.forEach(schedule => {
                const instructorId = schedule.instructor_id._id;
                if (totalSchedulesPerInstructor[instructorId]) {
                    totalSchedulesPerInstructor[instructorId] += schedule.schedule.length;
                } else {
                    totalSchedulesPerInstructor[instructorId] = schedule.schedule.length;
                }
            });
    
            // Prepare response data with instructor names and total schedules count
            const instructorsWithTotalSessions = instructors.map(instructor => ({
                instructor_name: instructor.name,
                total_schedules: totalSchedulesPerInstructor[instructor._id] || 0
            }));
    
         
    
            // Prepare final response data
            responseData.msg = "Data fetched successfully.";
            responseData.data = instructorsWithTotalSessions;
    
            return responseHelper.success(res, responseData);
        } catch (error) {
            console.error('Failed to fetch data with error:', error);
            responseData.msg = 'Failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },


    // Searchinstructor : async (req, res) => {
    //     let responseData = {};
    //     console.log(req.body, "body.............");
    //     try {
    //         const query = {
    //             active: true,
    //             deleteinstructor_status: false,
    //         };
    
    //         if (req.body.sex) {
    //             query.sex = req.body.sex;
    //         }
    
    //         if (req.body.country) {
    //             query['address.country'] = req.body.country;
    //         }
    
    //         if (req.body.time_zone) {
    //             query.time_zone = req.body.time_zone;
    //         }
    
    //         if (req.body.teaching_subject) {
    //             query.teaching_subject = { $in: req.body.teaching_subject }; // Assuming teaching_subject is an array
    //         }
    
    //         if (req.body.name) {
    //             query.name = new RegExp(req.body.name, 'i'); // Case-insensitive regex search
    //         }
    
    //         console.log(query, "data query............");
    //         let getinstructorList = await instructorDBHandler.getinstructorDetailsByQuery(query, { admin_password: 0 });
    //         responseData.msg = "Data fetched successfully.";
    //         responseData.data = getinstructorList;
    //         return responseHelper.success(res, responseData);
    //     } catch (error) {
    //         console.error('failed to fetch data with error::', error);
    //         responseData.msg = 'Failed to fetch data';
    //         return responseHelper.error(res, responseData);
    //     }
    // },
   


    Searchinstructor: async (req, res) => {
        let responseData = {};
    
    
        try {
            const query = {
                active: true,
                deleteinstructor_status: false,
            };
    
            // Handle sex filtering
            if (req.body.sex && req.body.sex.length > 0) {
                query.sex = { $in: req.body.sex };
            }
    
            // Handle country filtering
            if (req.body.country) {
                query['address.country'] = req.body.country;
            }
    
            // Handle time zone filtering
            if (req.body.time_zone) {
                query.time_zone = req.body.time_zone;
            }
    
       // Handle teaching_subject filtering
    if (req.body.teaching_subject && req.body.teaching_subject.length > 0) {
        query['teaching_subject'] = {
            $in: req.body.teaching_subject
        };
    }
    if (req.body.teaching_language && req.body.teaching_language.length > 0) {
        query['teaching_language'] = {
            $in: req.body.teaching_language
        };
    }
            // Handle name filtering
            if (req.body.name) {
                query.name = new RegExp(req.body.name, 'i'); // Case-insensitive regex search for name
            }
    
            // Handle ijazah filtering
            if (req.body.ijazah === 'Ijazah') {
                query.ijazah_title = { $ne: null, $exists: true, $not: { $size: 0 } }; // Check if ijazah_title is non-null, exists, and is a non-empty array
            }
 


// Handle hourly_rate range filtering
if (req.body.start_hourly_rate && req.body.last_hourly_rate) {
    const startHourlyRate = parseInt(req.body.start_hourly_rate, 10);
    const lastHourlyRate = parseInt(req.body.last_hourly_rate, 10);
  
    query.hourly_rate = {
        $gte: startHourlyRate,
        $lte: lastHourlyRate
    };
}


   
      // Handle ratting filtering
      if (req.body.ratting && req.body.ratting.length > 0) {
        let highestRating = Math.max(...req.body.ratting);
     
    
        // Add rating filter to the query
        query.ratting = { $gte: highestRating };
    }

            // console.log(query, "data query............");
    
            let getinstructorList = await instructorDBHandler.getinstructorDetailsByQuery(query, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getinstructorList;
    
            return responseHelper.success(res, responseData);
        } catch (error) {
            console.error('failed to fetch data with error::', error);
            responseData.msg = 'Failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    
    Searchstudent: async (req, res) => {
        let responseData = {};
  
    
        try {
            const query = {
                active: true,
                deleteuser_status: false,
            };
    
            // Handle sex filtering
            if (req.body.sex && req.body.sex.length > 0) {
                query.sex = { $in: req.body.sex };
            }
    
            // Handle country filtering
            if (req.body.country) {
                query['address.country'] = req.body.country;
            }
    
            // Handle time zone filtering
            if (req.body.time_zone) {
                query.time_zone = req.body.time_zone;
            }
    
       // Handle teaching_subject filtering
    if (req.body.learnning_subject && req.body.learnning_subject.length > 0) {
        query['learnning_subject'] = {
            $in: req.body.learnning_subject
        };
    }
    if (req.body.learnning_language && req.body.learnning_language.length > 0) {
        query['learnning_language'] = {
            $in: req.body.learnning_language
        };
    }
            // Handle name filtering
            if (req.body.name) {
                query.name = new RegExp(req.body.name, 'i'); // Case-insensitive regex search for name
            }
    
            
    


    
            let getstudentList = await userDbHandler.getUserDetailsByQuery(query, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getstudentList;
    
            return responseHelper.success(res, responseData);
        } catch (error) {
            console.error('failed to fetch data with error::', error);
            responseData.msg = 'Failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    updateInstructorProfile: async (req, res) => {
    
  
    
        let reqObj = req.body; 
        let instructor = req.instructor;
        let id = instructor.sub;
        let responseData = {};
        console.log(reqObj);
        console.log( req.files);
        
        try {
            let instructorData = await instructorDBHandler.getinstructorActiveInactiveDetailsById(id);
            
            if (!instructorData) {
                responseData.msg = 'Invalid Instructor.';
                return responseHelper.error(res, responseData);
            }
            
            let checkInstructorId = await instructorDBHandler.getinstructorDetailsByQuery({ email: reqObj.email });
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
                password:req.body.password
            };
    
            // if (req.body.password) {
            //     console.log();
            //     let encryptedPassword = await _encryptPassword(req.body.password);
            //     updatedObj.password = encryptedPassword;
            //     updatedObj.instructor_showpassword = req.body.instructor_showpassword;
            // }
           
            if (reqObj.fiqh) updatedObj.fiqh = reqObj.fiqh;
            if (reqObj.about) updatedObj.about = reqObj.about;
            if (reqObj.landmark) updatedObj.landmark = reqObj.landmark;
            if (reqObj.sect) updatedObj.sect = reqObj.sect;
            if (reqObj.teaching_language) updatedObj.teaching_language = reqObj.teaching_language;
            if (reqObj.dob) updatedObj.dob = reqObj.dob;
            if (req.files && req.files.upload_pic) {
                updatedObj.upload_pic = req.files.upload_pic[0].location;
            }
            if(reqObj.upload_pic=="") {
                updatedObj.upload_pic = reqObj.upload_pic;
                }
            // if (req.files && req.files.upload_video) {
            //     updatedObj.upload_video = req.files.upload_video[0].location;
            // }

            if (req.files && req.files.upload_video) {
                updatedObj.upload_video = req.files.upload_video[0].location;
            }
            if(reqObj.upload_video=="") {
             
                updatedObj.upload_video = reqObj.upload_video;
                }

            if (req.files && req.files.upload_recitation) {
                updatedObj.upload_recitation = req.files.upload_recitation[0].location;
            }
            if(reqObj.upload_recitation=="") {
             
                updatedObj.upload_recitation = reqObj.upload_recitation;
                }
          if (req.files && req.files.ijazah_document) {
                updatedObj.ijazah_document = ijazahDocumentalldata;
            }

      
            let updateProfile = await instructorDBHandler.updateinstructorDetailsById(id, updatedObj);
            responseData.msg = `Instructor updated successfully.`;
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('Failed to update Instructor profile with error:', error);
            responseData.msg = 'Failed to update Instructor';
            return responseHelper.error(res, responseData);
        }
    }, 
    
    updateInstructorMyAccountProfile: async (req, res) => {

    
        let reqObj = req.body; 
        let instructor = req.instructor;
        let id = instructor.sub;
        let responseData = {};
    
        try {
            let instructorData = await instructorDBHandler.getinstructorActiveInactiveDetailsById(id);
            
            if (!instructorData) {
                responseData.msg = 'Invalid Instructor.';
                return responseHelper.error(res, responseData);
            }
            
            let checkInstructorId = await instructorDBHandler.getinstructorDetailsByQuery({ email: reqObj.email });
            let checkUserId = await userDbHandler.getUserDetailsByQuery({ email: reqObj.email });
    
            if (checkInstructorId.length && checkInstructorId[0]._id != id) {
                responseData.msg = 'Email Already Exist.';
                return responseHelper.error(res, responseData);
            }
            if (checkUserId.length && checkUserId[0]._id != id) {
                responseData.msg = 'Email Already Exist.';
                return responseHelper.error(res, responseData);
            }
    
            
        
          

            
            let updatedObj = {
                name: reqObj.name,
                phone_number: reqObj.phone_number,
         
                email: reqObj.email,
                address: {
                    city: reqObj.city,
                    country: reqObj.country,
                },
              
           
            };
    


      
            if (reqObj.sex) updatedObj.sex = reqObj.sex;
            if (reqObj.time_zone) updatedObj.time_zone = reqObj.time_zone;
            if (reqObj.landmark) updatedObj.landmark = reqObj.landmark;
            if (reqObj.dob) updatedObj.dob = reqObj.dob;
            // if (req.files && req.files.upload_pic) {
            //     updatedObj.upload_pic = req.files.upload_pic[0].location;
            // }
          
            if (req.files && req.files.upload_pic) {
                updatedObj.upload_pic = req.files.upload_pic[0].location;
            }
            if(reqObj.upload_pic=="") {
             
                updatedObj.upload_pic = reqObj.upload_pic;
                }

        
            let updateProfile = await instructorDBHandler.updateinstructorDetailsById(id, updatedObj);
            responseData.msg = `Instructor updated successfully.`;
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('Failed to update Instructor profile with error:', error);
            responseData.msg = 'Failed to update Instructor';
            return responseHelper.error(res, responseData);
        }
    },
    
    /**
     *  Method to update Profile
     */
     updateProfile: async(req, res) => {
        let reqObj = req.body; 
        let instructor = req.instructor;
        let id = instructor.sub;
        log.info('Recieved request for Instructor Profile update:', reqObj);
        let responseData = {};
        try {
            // let instructorData = await instructorDBHandler.getinstructorDetailsById(id, {password: 0});
            let instructorData = await instructorDBHandler.getinstructorDetailsById(id);
           
            if (!instructorData) {
                responseData.msg = 'Invalid Instructor.';
                return responseHelper.error(res, responseData);
            }

            let checkPhoneNumber = await instructorDBHandler.getinstructorDetailsByQuery({ phone_number: reqObj.phone_number });
            let checkinstructorname = await instructorDBHandler.getinstructorDetailsByQuery({ name: reqObj.name });
            let checkInstructorId = await instructorDBHandler.getinstructorDetailsByQuery({ email: reqObj.email });
            let checkUserId = await userDbHandler.getUserDetailsByQuery({ email: reqObj.email });
           
          
            if (checkInstructorId.length && checkInstructorId[0]._id != id) {
                responseData.msg = ' Email Already Exist .';
                return responseHelper.error(res, responseData);
            }
            if (checkUserId.length && checkUserId[0]._id != id) {
                responseData.msg = ' Email Already Exist .';
                return responseHelper.error(res, responseData);
            }
            let updatedObj = {

                name: reqObj.name,
                phone_number: reqObj.phone_number,
                time_zone: reqObj.time_zone,
                // dob: reqObj.dob,
                teaching_subject: reqObj.teaching_subject,
                // teaching_language: reqObj.teaching_language,
                // hourly_rate: reqObj.hourly_rate,
                sex: reqObj.sex,
                email: reqObj.email,
              
                address: {
                    city: reqObj.city,
                    country: reqObj.country,
                },
            }
            let updateProfile = await instructorDBHandler.updateinstructorDetailsById(id, updatedObj);
            responseData.msg = `Profile updated sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to get Instructor signup with error::', error);
            responseData.msg = 'failed to get Instructor login';
            return responseHelper.error(res, responseData);
        }
    },

    /**
     * Method to handle change password
     */
    changePassword: async(req, res) => {
        let reqObj = req.body; 
        let instructor = req.instructor;
        let id = instructor.sub;
        log.info('Recieved request for Instructor Profile update:', reqObj);
        let responseData = {};
        try {
            let instructorData = await instructorDBHandler.getinstructorDetailsById(id);
            let comparePassword = await _comparePassword(reqObj.old_password, instructorData.password);
            if (!comparePassword) {
                responseData.msg = `Invalid old password.`;
                return responseHelper.error(res, responseData);
            }
            let compareNewAndOld = await _comparePassword(reqObj.new_password, instructorData.password);
            if (compareNewAndOld) {
                responseData.msg = `New password must be different from old password.`;
                return responseHelper.error(res, responseData);
            }
            let updatedObj = {
                password: await _encryptPassword(reqObj.new_password),
                instructor_showpassword:reqObj.new_password
            }
            let updateProfile = await instructorDBHandler.updateinstructorDetailsById(id, updatedObj);
            responseData.msg = `Password Updated succesfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    },


    // deleteAccount : async (req,res) =>{
    //     let instructor = req.instructor;
    //     let id = instructor.sub;
    //     log.info('Recieved request for Delete Account:', req.instructor);
    //     let responseData = {};
    //     try {
    //         let instructorData = await instructorDBHandler.getinstructorDetailsById(id);
    //         if(!instructorData) {
    //             responseData.msg = `account does not exist.`;
    //             return responseHelper.error(res, responseData);
    //         }

    //         let accountDeleted = await instructorDBHandler.deleteinstructorById(id)
    //         if(!accountDeleted) {
    //             responseData.msg = `error while deleting the account .`;
    //             return responseHelper.error(res, responseData);
    //         }
    
    //         responseData.msg = `Account deleted sucessfully .`;
    //         return responseHelper.success(res, responseData);

    //     } catch (error) {
    //         log.error('failed to update with error::', error);
    //         responseData.msg = 'failed to update data';
    //         return responseHelper.error(res, responseData);
    //     }
    // },


    deleteAccount: async (req, res) => {
        try {
            let responseData = {};
            let instructor = req.instructor;
            const _id = instructor.sub;
            let updatedData = {
                active: req.body.active
            }
            let updateinstructor = await instructorDBHandler.updateinstructorDetailsById(_id, updatedData);
            if (!updateinstructor) {
                responseData.msg = "error while deleting the account."
                return responseHelper.error(res, responseData);
            }
            log.info('Instructor updated in the database collection', updateinstructor);
            responseData.msg = "Account deleted sucessfully.";
            return responseHelper.success(res, responseData);

        } catch (err) {
            log.error('failed to fetch data with error::', err);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }

    },


    uploadProfilelogo : async(req,res) => {
        let id = req.instructor.sub;
        let responseData = {}
        try {
        const files = req.files;
	    const imageUrls = await Promise.all(files.map(file => multerService.generateImageUrl(file)));
    
        if(typeof(imageUrls) === "string") return res.status(400).json({error:"Error in Uploading Images"})
        if(typeof(imageUrls) === "string") return response.error({msg: "Error in Uploading Images"})

        let uploadedObj = {
            profile_pic : imageUrls
        }

        let updateProfile = await instructorDBHandler.updateinstructorDetailsById(id, uploadedObj);
        if(!updateProfile) {
            responseData.msg = `error while uploading the image .`;
            return responseHelper.error(res, responseData);
        }

        updateProfile = await instructorDBHandler.getinstructorDetailsById(id);
        responseData.msg = `image uploaded suceesfully.`;
        responseData.result = updateProfile
            return responseHelper.success(res, responseData);
            
        } catch (error) {
            log.error('failed to upload profile_pic with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    },
//     get_All_inviteby_instructor_ID: async (req, res) => {
//         let responseData = {};
//         try {
//             let instructor = req.instructor;
//         let id = instructor.sub;
//           const Invitedata = {
           
//             instructor_id: id
//           };
      
//           console.log(Invitedata, "Invitedata.....................");
//           let getInstructorScheduleList = await InviterequestDbHandler.getinviteDetailsByQuery(Invitedata);
//           console.log(getInstructorScheduleList, "getInstructorScheduleList.........................");
      
//           responseData.msg = "Data fetched successfully.";
//           responseData.data = getInstructorScheduleList;
//           return responseHelper.success(res, responseData);
//         } catch (error) {
//           log.error('failed to fetch data with error::', error);
//           responseData.msg = 'failed to fetch data';
//           return responseHelper.error(res, responseData);
//         }
//       }
//    ,



   get_All_inviteby_instructor_ID: async (req, res) => {
    let responseData = {};
    try {
        let instructor = req.instructor;
        let id = instructor.sub;
        
        const Invitedata = {
           
            instructor_id: id
          };
        const getInstructorInviteList = await InviterequestDbHandler.getinviteDetailsByQuery(Invitedata);
        
        if (getInstructorInviteList.length === 0) {
            responseData.msg = "No invites found.";
            responseData.data = [];
            return responseHelper.success(res, responseData);
        }

        let matchedInvites = [];
        
        // Create a map for schedules by instructor ID
        let schedulesMap = {};
        for (const invite of getInstructorInviteList) {
            const instructorId = invite.instructor_id._id.toString();





            // Fetch schedules if not already fetched
            if (!schedulesMap[instructorId]) {
                schedulesMap[instructorId] = await InstructorScheduleDbHandler.getscheduleDetailsByQuery({ instructor_id: instructorId });
            }

            const instructorSchedules = schedulesMap[instructorId];


// Check if there is a matching schedule for the invite
const isMatchFound = instructorSchedules.some(scheduleObj => {
const scheduleInstructorId = scheduleObj.instructor_id._id ? scheduleObj.instructor_id._id.toString() : scheduleObj.instructor_id.toString();

return scheduleObj.schedule.some(schedule => {
    // Convert both invite and schedule times to 24-hour format
    const inviteStartTime24 = invite.start_time.includes('AM') || invite.start_time.includes('PM')
        ? convertTo24HourFormat(invite.start_time)
        : invite.start_time;

    const inviteEndTime24 = invite.end_time.includes('AM') || invite.end_time.includes('PM')
        ? convertTo24HourFormat(invite.end_time)
        : invite.end_time;

    const scheduleStartTime24 = schedule.start_time.includes('AM') || schedule.start_time.includes('PM')
        ? convertTo24HourFormat(schedule.start_time)
        : schedule.start_time;

    const scheduleEndTime24 = schedule.end_time.includes('AM') || schedule.end_time.includes('PM')
        ? convertTo24HourFormat(schedule.end_time)
        : schedule.end_time;

    // Log details of the invite and schedule being compared
    // console.log(`Comparing Invite:`, {
    //     invite_date: new Date(invite.date).toISOString().slice(0, 10),
    //     invite_start_time: inviteStartTime24,
    //     invite_end_time: inviteEndTime24,
    //     instructor_id: invite.instructor_id._id.toString()
    // });

    // console.log(`With Schedule:`, {
    //     schedule_date: new Date(schedule.date).toISOString().slice(0, 10),
    //     schedule_start_time: scheduleStartTime24,
    //     schedule_end_time: scheduleEndTime24,
    //     instructor_id: scheduleInstructorId
    // });

    const isDateMatch = new Date(schedule.date).toISOString().slice(0, 10) === new Date(invite.date).toISOString().slice(0, 10);
    const isStartTimeMatch = scheduleStartTime24 === inviteStartTime24;
    const isEndTimeMatch = scheduleEndTime24 === inviteEndTime24;
    const isInstructorIdMatch = scheduleInstructorId === invite.instructor_id._id.toString();

    // Log whether each condition matches
    // console.log('isDateMatch:', isDateMatch);
    // console.log('isStartTimeMatch:', isStartTimeMatch);
    // console.log('isEndTimeMatch:', isEndTimeMatch);
    // console.log('isInstructorIdMatch:', isInstructorIdMatch);

    // Return true if all conditions are met
    return isDateMatch && isStartTimeMatch && isEndTimeMatch && isInstructorIdMatch;
});
});



            if (isMatchFound) {
                matchedInvites.push(invite);
            }
        }

   

        responseData.msg = "Data fetched successfully.";
        responseData.data = matchedInvites;
        return responseHelper.success(res, responseData);

    } catch (error) {
        console.error('Failed to fetch data with error:', error);
        responseData.msg = 'Failed to fetch data';
        return responseHelper.error(res, responseData);
    }
},




//    updateInviteRequest :async (req, res) => {
//     console.log(req.body,"body................");
//     try {



//         let responseData = {};

//         const { instructor_id, student_id, date, start_time, end_time, status, invite_id } = req.body;

//         // Validate instructor and student IDs
//         let instructorData = await instructorDBHandler.getinstructorActiveInactiveDetailsById(instructor_id);
//         if (!instructorData) {
//             responseData.msg = 'Invalid Teacher.';
//             return responseHelper.error(res, responseData);
//         }

//         let userData = await userDbHandler.getUserActiveInactiveDetailsById(student_id);
//         if (!userData) {
//             responseData.msg = 'Invalid Student.';
//             return responseHelper.error(res, responseData);
//         }

//         // Validate start and end times
//         if (!start_time || !end_time) {
//             responseData.msg = "Start time and end time are required.";
//             return responseHelper.error(res, responseData);
//         }

       

     
//         const updateInvite = {
//             status: status,
//         };

     
//         const data = await InviterequestDbHandler.updateinviteDetailsById(invite_id, updateInvite);

//         if (!data) {
//             responseData.msg = "Some error";
//             return responseHelper.error(res, responseData);
//         }
// if(status=="accept"){
//     log.info('Content created in the database collection', data);
//     responseData.msg = 'Request Accepted Successfully.....';
//     return responseHelper.success(res, responseData);
// }
// if(status=="reject"){
//     log.info('Content created in the database collection', data);
//     responseData.msg = 'Request Rejected Successfully.....';
//     return responseHelper.success(res, responseData);
// }   
//     } catch (error) {
//         log.error('Failed to create Content with error::', error);
//         responseData.msg = 'Failed to create Content';
//         return responseHelper.error(res, responseData);
//     }
// }
updateInviteRequest: async (req, res) => {
    console.log(req.body, "body................");
    try {
        let responseData = {};

        // Check if the request body is for a single invite or multiple invites
        if (Array.isArray(req.body.invites)) {
            // Handle multiple invites (2nd body format)
            const inviteUpdates = req.body.invites.map(async (invite) => {
                const { instructor_id, student_id, date, start_time, end_time, status, invite_id } = invite;

                // Validate instructor and student IDs
                let instructorData = await instructorDBHandler.getinstructorActiveInactiveDetailsById(instructor_id);
                if (!instructorData) {
                    responseData.msg = 'Invalid Teacher.';
                    return responseHelper.error(res, responseData);
                }

                let userData = await userDbHandler.getUserActiveInactiveDetailsById(student_id);
                if (!userData) {
                    responseData.msg = 'Invalid Student.';
                    return responseHelper.error(res, responseData);
                }

                // Validate start and end times
                if (!start_time || !end_time) {
                    responseData.msg = "Start time and end time are required.";
                    return responseHelper.error(res, responseData);
                }

                const updateInvite = {
                    status: status,
                };

                const data = await InviterequestDbHandler.updateinviteDetailsById(invite_id, updateInvite);

                if (!data) {
                    responseData.msg = `Failed to update invite with ID: ${invite_id}`;
                    return responseHelper.error(res, responseData);
                }

                if (status === "accept") {
                    log.info('Content created in the database collection', data);
                    responseData.msg = 'All invites accepted successfully.';
                }

                if (status === "reject") {
                    log.info('Content created in the database collection', data);
                    responseData.msg = 'All invites rejected successfully.';
                }
            });

            // Wait for all updates to complete
            await Promise.all(inviteUpdates);
            return responseHelper.success(res, responseData);

        } else {
            // Handle a single invite (1st body format)
            const { instructor_id, student_id, date, start_time, end_time, status, invite_id } = req.body;

            // Validate instructor and student IDs
            let instructorData = await instructorDBHandler.getinstructorActiveInactiveDetailsById(instructor_id);
            if (!instructorData) {
                responseData.msg = 'Invalid Teacher.';
                return responseHelper.error(res, responseData);
            }

            let userData = await userDbHandler.getUserActiveInactiveDetailsById(student_id);
            if (!userData) {
                responseData.msg = 'Invalid Student.';
                return responseHelper.error(res, responseData);
            }

            // Validate start and end times
            if (!start_time || !end_time) {
                responseData.msg = "Start time and end time are required.";
                return responseHelper.error(res, responseData);
            }

            const updateInvite = {
                status: status,
            };

            const data = await InviterequestDbHandler.updateinviteDetailsById(invite_id, updateInvite);

            if (!data) {
                responseData.msg = "Some error";
                return responseHelper.error(res, responseData);
            }

            if (status === "accept") {
                log.info('Content created in the database collection', data);
                responseData.msg = 'Request Accepted Successfully.';
                return responseHelper.success(res, responseData);
            }

            if (status === "reject") {
                log.info('Content created in the database collection', data);
                responseData.msg = 'Request Rejected Successfully.';
                return responseHelper.success(res, responseData);
            }
        }
    } catch (error) {
        log.error('Failed to create Content with error::', error);
        responseData.msg = 'Failed to process request';
        return responseHelper.error(res, responseData);
    }
}




,
addrecording_video: async(req,res) => {
    try {
        let responseData = {};
      
        const newVideo= {
            instructor_id: req.body.instructor_id,
            recording_video: req.file.location,
            date:req.body.date,
            start_time:req.body.start_time,
            end_time:req.body.end_time,
            recording_duration:req.body.recording_duration,
        }

console.log(newVideo,"newVideo..................");

        const data = await recordingvideoDbHandler.createrecordingvideo(newVideo)

        if (!data) {
            responseData.msg = "failed to create Recording video."
            return responseHelper.error(res, responseData);
        }
        log.info('Recording video created in the database collection', data);
        responseData.msg = "Recording video created Successfully.";
        return responseHelper.success(res, responseData);

    } catch (error) {
        log.error('failed to create Recording video  with error::', error);
        responseData.msg = 'failed to create Recording video';
        return responseHelper.error(res, responseData);
    }
},


get_allrecordingvideo: async (req, res) => {

    try {
        let responseData = {};
        const query = {}

        
        const recordingvideo = await recordingvideoDbHandler.getrecordingvideoDetailsByQuery(query);
      
        
        if (!recordingvideo) {
            responseData.msg = "No Such recordingvideo exists"
            return responseHelper.error(res, responseData);
        }
        responseData.msg = "Data Fetched Successfully .";
        responseData.data = recordingvideo;
        return responseHelper.success(res, responseData);
    } catch (error) {
        log.error('failed to fetch  recordingvideo data with error::', error);
        responseData.msg = 'failed to fetch recordingvideo data'
        return responseHelper.error(res, responseData);
    }
},

get_single_recordingvideo: async (req, res) => {
    try {
        console.log(req.body);
        
        let responseData = {};
        const idWithDate = req.body.id; // '66629c1eb234330b0cafad4f,2024-09-15'
        const instructorId = idWithDate.split(',')[0]; // '66629c1eb234330b0cafad4f'
        
        const query = {
            instructor_id: instructorId,
            date: req.body.date
        };


console.log(query,"query...........");

        const recordingvideo = await recordingvideoDbHandler.getrecordingvideoDetailsByQuery(query);
        if (!recordingvideo) {
            responseData.msg = "No Such recordingvideo exists"
            return responseHelper.error(res, responseData);
        }
        responseData.msg = "Data Fetched Successfully .";
        responseData.data = recordingvideo;
        return responseHelper.success(res, responseData);
    } catch (error) {
        log.error('failed to fetch  recordingvideo data with error::', error);
        responseData.msg = 'failed to fetch recordingvideo data'
        return responseHelper.error(res, responseData);
    }
},

addtestattampt: async (req, res) => {
    
    
    let reqObj = req.body; 
    let instructor = req.instructor;
    let id = instructor.sub;
    let responseData = {};

    try {
        let instructorData = await instructorDBHandler.getinstructorActiveInactiveDetailsById(id);
        
        if (!instructorData) {
            responseData.msg = 'Invalid Instructor.';
            return responseHelper.error(res, responseData);
        }


         let updatedObj = {
            test_attampt:instructorData.test_attampt+1
        };
        let updateProfile = await instructorDBHandler.updateinstructorDetailsById(id, updatedObj);
        responseData.msg = `Thanku For Your Test .`;
        return responseHelper.success(res, responseData);

    } catch (error) {
        log.error('Failed to update Instructor profile with error:', error);
        responseData.msg = 'Failed to update Instructor';
        return responseHelper.error(res, responseData);
    }
},




testPricePayment : async (req, res, next) => {
    console.log("Payment process started...");
    console.log("Request body:", req.body);
 
    let instructor = req.instructor;
    let id = instructor.sub;
    let response = {};
  
    try {
      // Create a payment intent with Stripe
      const paymentIntent = await stripe.paymentIntents.create({
        amount: req.body.TotaltestPrice.formData.testpriceforteacher* 100, // Stripe expects the amount in cents
        currency: 'usd',
      });
  
      console.log("Payment Intent:", paymentIntent);
  
      // Create a payment record in your database
      const postObj = {
        person_id: id,
        subscription_data: {
            name: req.body.TotaltestPrice.formData.name,
            country:  req.body.TotaltestPrice.formData.country,
            city: req.body.TotaltestPrice.formData.city,
            state:req.body.TotaltestPrice.formData.state,
            address_1:req.body.TotaltestPrice.formData.address_1,
            address_2: req.body.TotaltestPrice.formData.address_2,
            email:req.body.TotaltestPrice.formData.email,
            phone_number: req.body.TotaltestPrice.formData.phone_number,
            zip_code :req.body.TotaltestPrice.formData.zip_code,
            testpriceforteacher : req.body.TotaltestPrice.formData.testpriceforteacher,
        
           },
        trans_id: paymentIntent.id,
      };
  
      const payment = await paymentModel.createpayment(postObj);
      if (!payment) {
        console.error('Error while creating payment record');
        return next(httpErrors(400, { "apiStatus": "Failure", "msg": "Payment record creation failed." }));
      }
  
      const clientSecret = paymentIntent.client_secret;
      console.log("Client Secret:", clientSecret);
  
      // Sending the client secret back to the client for further processing
      response.data = clientSecret;
      response.msg = "Data fetched successfully";
      return responseHelper.success(res, response);
  
    } catch (error) {
      console.error("Error during payment processing:", error.message);
      response.msg = error.message;
      return responseHelper.error(res, response);
    }
  },
  get_all_payment_byId: async (req, res) => {

    try {
        let responseData = {};
        let instructor = req.instructor;
        let id = instructor.sub;
const qurry={
    person_id:id
}
        
        const paymentdata = await paymentModel.getpaymentDetailsByQuery(qurry);
         if (!paymentdata) {
            responseData.msg = "No Such recordingvideo exists"
            return responseHelper.error(res, responseData);
        }
        responseData.msg = "Data Fetched Successfully .";
        responseData.data = paymentdata;
        return responseHelper.success(res, responseData);
    } catch (error) {
        log.error('failed to fetch  recordingvideo data with error::', error);
        responseData.msg = 'failed to fetch recordingvideo data'
        return responseHelper.error(res, responseData);
    }
},


};