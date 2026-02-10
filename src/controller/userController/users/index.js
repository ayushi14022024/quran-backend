'use strict';
const logger = require('../../../services/logger');
const log = new logger('userInfoController').getChildLogger();
const dbService = require('../../../services/db/services');
const emailService = require('../../../services/sendEmail');
const bcrypt = require('bcryptjs');
const config = require('../../../config/environments');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const userDbHandler = dbService.User;
const instructorDBHandler = dbService.instructor;
const verificationDbHandler = dbService.Verification;
const contactDBHandler = dbService.Contact;
const InstructorScheduleDbHandler = dbService.schedule;
const RattingDbHandler = dbService.ratting;
const BannerDbHandler = dbService.Banner;
const InviterequestDbHandler = dbService.Invite;
const CourseDbHandler = dbService.Course;
const paymentModel = dbService.payment;
const WatchrecordingVideoDbHandler = dbService.watchrecordingvideo;
const templates = require('../../../utils/templates/template');
const multerService = require('../../../services/multer');
const moment = require('moment'); // Ensure you have moment.js for easier date manipulation
const stripe = require('stripe')('');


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
function resetTimeToMidnight(date) {
    date.setUTCHours(0, 0, 0, 0);
    return date;
}
  
/**
 * Method to update user Email verification Database
 */
let _handleVerificationDataUpdate = async(id) => {
    log.info('Received request for deleting verification token::', id);
    let deletedInfo = await verificationDbHandler.deleteVerificationById(id);
    return deletedInfo;
};
const calculateExpiryDate = (updatedAt, months) => {
    const updatedDate = new Date(updatedAt); // Convert updatedAt to a Date object
    const expiryDate = new Date(updatedDate); // Create a copy of the updated date
  
    expiryDate.setMonth(expiryDate.getMonth() + months); // Add the subscription months
  
    return expiryDate; // Return the calculated expiry date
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

// Helper function to convert 12-hour time to 24-hour time format
function convertTo24Hour(time) {
    if (!time) {
        throw new Error("Time is required for conversion.");
    }

    const [hoursMinutes, period] = time.split(' ');
    let hours, minutes;
    if (period) {
        [hours, minutes] = hoursMinutes.split(':').map(Number);
        if (period === 'PM' && hours !== 12) {
            hours += 12;
        }
        if (period === 'AM' && hours === 12) {
            hours = 0;
        }
    } else {
        [hours, minutes] = time.split(':').map(Number);
    }

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}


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

function convertTo12HourFormat(time) {
    let [hour, minute] = time.split(':');
    hour = parseInt(hour);
    let ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;  // Convert '00' to '12' and handle hour conversion
    return `${hour}:${minute} ${ampm}`;
}

// Function to convert date strings to a comparable format (ISO string)
function normalizeDate(date) {
    return new Date(date).toISOString();
}
function convertToSeconds(duration){
    if (!duration) {
      console.error('Invalid duration:', duration);
      return 0;  // Return 0 if duration is undefined or invalid
    }
  
    const [hours, minutes, seconds] = duration.split(':').map(Number);
    return (hours * 3600) + (minutes * 60) + seconds;
  }
  
 
  function  convertToHHMMSS(seconds){
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
  
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
function calculateTotalWatchTime(WatchRecordingVideoList) {
    let totalSeconds = 0;
  
    // Loop through the list and sum the durations where watch is true
    WatchRecordingVideoList.forEach((recording) => {
      // Check if recordingvideo_id and recording_duration exist
      if (recording.recordingvideo_id && recording.recordingvideo_id.recording_duration) {
        const duration = recording.recordingvideo_id.recording_duration;
        totalSeconds += convertToSeconds(duration);
      } else {
        console.log('Duration is missing for recording:', recording);
      }
    });
  
    // Convert total seconds back to hh:mm:ss format
    return convertToHHMMSS(totalSeconds);
  }
// Helper function to update instructor's average rating
async function updateInstructorRating(instructorId, res, responseData) {
    let rattingAllData = await RattingDbHandler.getrattingDetailsByQuery({ instructor_id: instructorId });

    if (!rattingAllData || rattingAllData.length === 0) {
        responseData.msg = "Some error or no ratings found.";
        return responseHelper.error(res, responseData);
    }

    let totalRatting = 0;

    // Calculate the sum of all the ratings
    for (let i = 0; i < rattingAllData.length; i++) {
        totalRatting += rattingAllData[i].ratting;
    }

    // Calculate the average rating
    let averageRatting = totalRatting / rattingAllData.length;

    let updatedObj = {
        ratting: averageRatting // Store the average rating
    };

    console.log(updatedObj, "updatedObj.................");

    let updateProfile = await instructorDBHandler.updateinstructorDetailsById(instructorId, updatedObj);

    if (!updateProfile) {
        responseData.msg = "Some error in updating rating.";
        return responseHelper.error(res, responseData);
    }

    responseData.msg = `Thank you for providing your rating.`;
    return responseHelper.success(res, responseData);
}



function convertTimeTo12Hour(time) {
    const [timePart, modifier] = time.split(' ');
    let [hours, minutes] = timePart.split(':');
  
    if (hours === '12') {
        hours = modifier === 'AM' ? '00' : '12';
    } else if (modifier === 'PM') {
        hours = String(Number(hours) + 12);
    }
  
    return `${hours}:${minutes}`;
}

  function convertDateToISO(dateString) {
    // Convert 'DD MM YYYY' to 'YYYY-MM-DDTHH:mm:ss.sssZ'
    const [day, month, year] = dateString.split(' ');
    const dateObj = new Date(`${year}-${month}-${day}T00:00:00Z`);
    return dateObj.toISOString();
  }

  function parseTimeToDate(time) {
    const [timeString, modifier] = time.split(' ');
    let [hours, minutes] = timeString.split(':').map(Number);
  
    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;
  
    const now = new Date();
    now.setHours(hours, minutes, 0, 0); // Set hours and minutes with 0 seconds
    return now;
  }
  
  function getTimeSlots(startTime, endTime, interval) {
    let slots = [];
    let currentTime = new Date(startTime);
  
    while (currentTime <= endTime) {
      const time = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
      slots.push(time);
      currentTime.setMinutes(currentTime.getMinutes() + interval); // Increment by interval (30 minutes)
    }
  
    return slots;
  }


  function getTimeSlots24hour(startTime, endTime, interval) {
    let slots = [];

    // Parse the start and end times as Date objects
    const start = new Date(`1970-01-01T${startTime}:00`); // Using a fixed date since we're only interested in the time
    const end = new Date(`1970-01-01T${endTime}:00`);

    // Make sure we handle the case where start time is greater than end time
    if (start >= end) {
        console.error("Start time must be less than end time.");
        return slots; // Return an empty array if the times are invalid
    }

    let currentTime = start;

    // Generate the time slots
    while (currentTime <= end) {
        // Format the time to "HH:mm"
        const time = currentTime.toTimeString().slice(0, 5); // Get the HH:mm format
        slots.push(time);
        currentTime.setMinutes(currentTime.getMinutes() + interval); // Increment by interval (30 minutes)
    }

    return slots;
}

/**************************
 * END OF PRIVATE FUNCTIONS
 **************************/
module.exports = {
    /**
     * Method to get User Profilr
     */
    getProfile: async(req, res) => {
        let user = req.user;
        let id = user.sub;
        log.info('Recieved request for User Profile for User:', user);
        let responseData = {};
        try {
            // let userData = await userDbHandler.getUserDetailsById(id, {password: 0});
            let userData = await userDbHandler.getUserDetailsById(id);
            if(!userData){
                responseData.msg = `user profile does not exist .`;
                return responseHelper.success(res, responseData);
            } else {
                var uData = {...userData._doc};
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
            log.error('failed to get user signup with error::', error);
            responseData.msg = 'failed to get user login';
            return responseHelper.error(res, responseData);
        }
    },

    /**
     *  Method to update Profile
     */


    updateStudentProfile: async(req, res) => {
        

  
        let reqObj = req.body; 
        let user = req.user;
        let id = user.sub;
    
        log.info('Recieved request for Student Profile update:', reqObj);
        let responseData = {};
        try {
            // let userData = await userDbHandler.getUserDetailsById(id, {password: 0});
            let userData = await userDbHandler.getUserActiveInactiveDetailsById(id);
           
            if (!userData) {
                responseData.msg = 'Invalid Student.';
                return responseHelper.error(res, responseData);
            }
           let checkStudentEmail = await userDbHandler.getUserDetailsByQuery({ email: reqObj.email });
            let checkInstructorEmail = await instructorDBHandler.getinstructorDetailsByQuery({ email: reqObj.email });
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
                time_zone: reqObj.time_zone,
                learnning_subject: reqObj.learnning_subject,
                sex: reqObj.sex,
                email: reqObj.email,
                address: {
                    city: reqObj.city,
                    country: reqObj.country,
                },
     
            };
    
         
            if (reqObj.tutor_sex) updatedObj.tutor_sex = reqObj.tutor_sex;
            if (reqObj.landmark) updatedObj.landmark = reqObj.landmark;
            if (reqObj.learnning_language) updatedObj.teaching_language = reqObj.learnning_language;
            if (reqObj.dob) updatedObj.dob = reqObj.dob;
            // if (req.files && req.files.profile_pic) {
            //     updatedObj.profile_pic = req.files.profile_pic[0].location;
            // }
            if (req.files && req.files.profile_pic) {
                updatedObj.profile_pic = req.files.profile_pic[0].location;
            }
            if(reqObj.profile_pic=="") {
             
                updatedObj.profile_pic = reqObj.profile_pic;
                }
            let updateProfile = await userDbHandler.updateUserDetailsById(id, updatedObj);
            responseData.msg = `Profile updated sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to get Student signup with error::', error);
            responseData.msg = 'failed to update Student.';
            return responseHelper.error(res, responseData);
        }
    },



     updateProfile: async(req, res) => {
        let reqObj = req.body; 
        let user = req.user;
        let id = user.sub;
        log.info('Recieved request for Student Profile update:', reqObj);
        let responseData = {};
        try {
            // let userData = await userDbHandler.getUserDetailsById(id, {password: 0});
            let userData = await userDbHandler.getUserDetailsById(id);
           
            if (!userData) {
                responseData.msg = 'Invalid Student.';
                return responseHelper.error(res, responseData);
            }

            let checkPhoneNumber = await userDbHandler.getUserDetailsByQuery({ phone_number: reqObj.phone_number });
            let checkUsername = await userDbHandler.getUserDetailsByQuery({ name: reqObj.name });
            let checkStudentEmail = await userDbHandler.getUserDetailsByQuery({ email: reqObj.email });
            let checkInstructorEmail = await instructorDbHandler.getinstructorDetailsByQuery({ email: reqObj.email });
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
                hourly_rate: reqObj.hourly_rate,
                time_zone: reqObj.time_zone,
                // dob: reqObj.dob,
                learnning_subject: reqObj.learnning_subject,
                // learnning_language: reqObj.learnning_language,
                tutor_sex: reqObj.tutor_sex,
                sex: reqObj.sex,
                email: reqObj.email,
                name: reqObj.name,
                address: {
                    city: reqObj.city,
                    country: reqObj.country,
                },
            }
            let updateProfile = await userDbHandler.updateUserDetailsById(id, updatedObj);
            responseData.msg = `Profile updated sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to get Student signup with error::', error);
            responseData.msg = 'failed to get Student login';
            return responseHelper.error(res, responseData);
        }
    },

    /**
     * Method to handle change password
     */
    changePassword: async(req, res) => {
        let reqObj = req.body; 
        let user = req.user;
        let id = user.sub;
        log.info('Recieved request for Student Profile update:', reqObj);
        let responseData = {};
        try {
            let userData = await userDbHandler.getUserDetailsById(id);
            let comparePassword = await _comparePassword(reqObj.old_password, userData.password);
            if (!comparePassword) {
                responseData.msg = `Invalid old password.`;
                return responseHelper.error(res, responseData);
            }
            let compareNewAndOld = await _comparePassword(reqObj.new_password, userData.password);
            if (compareNewAndOld) {
                responseData.msg = `New password must be different from old password.`;
                return responseHelper.error(res, responseData);
            }
            let updatedObj = {
                password: await _encryptPassword(reqObj.new_password),
                user_showpassword:reqObj.new_password
            }
            let updateProfile = await userDbHandler.updateUserDetailsById(id, updatedObj);
            responseData.msg = `Password Updated Sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    },


    // deleteAccount : async (req,res) =>{
    //     let user = req.user;
    //     let id = user.sub;
    //     log.info('Recieved request for Delete Account:', req.user);
    //     let responseData = {};
    //     try {
    //         let userData = await userDbHandler.getUserDetailsById(id);
    //         if(!userData) {
    //             responseData.msg = `account does not exist.`;
    //             return responseHelper.error(res, responseData);
    //         }

    //         let accountDeleted = await userDbHandler.deleteUserById(id)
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
            let user = req.user;
            const _id = user.sub;
            let updatedData = {
                active: req.body.active
            }
            let updateUser = await userDbHandler.updateUserDetailsById(_id, updatedData);
            if (!updateUser) {
                responseData.msg = "error while deleting the account."
                return responseHelper.error(res, responseData);
            }
            log.info('Student updated in the database collection', updateUser);
            responseData.msg = "Account deleted sucessfully.";
            return responseHelper.success(res, responseData);

        } catch (err) {
            log.error('failed to fetch data with error::', err);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }

    },


    uploadProfilelogo : async(req,res) => {
        let id = req.user.sub;
        let responseData = {}
        try {
        const files = req.files;
	    const imageUrls = await Promise.all(files.map(file => multerService.generateImageUrl(file)));
    
        if(typeof(imageUrls) === "string") return res.status(400).json({error:"Error in Uploading Images"})
        if(typeof(imageUrls) === "string") return response.error({msg: "Error in Uploading Images"})

        let uploadedObj = {
            profile_pic : imageUrls
        }

        let updateProfile = await userDbHandler.updateUserDetailsById(id, uploadedObj);
        if(!updateProfile) {
            responseData.msg = `error while uploading the image .`;
            return responseHelper.error(res, responseData);
        }

        updateProfile = await userDbHandler.getUserDetailsById(id);
        responseData.msg = `image uploaded suceesfully.`;
        responseData.result = updateProfile
            return responseHelper.success(res, responseData);
            
        } catch (error) {
            log.error('failed to upload profile_pic with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    },


//     addInviteRequest: async (req, res) => {
//         try {
          
    
//             let responseData = {};
//             let coursedata = [];
    
            
//             let instructorData = await instructorDBHandler.getinstructorActiveInactiveDetailsById(req.body.instructor_id);
//             if (!instructorData) {
//                 responseData.msg = 'Invalid Teacher.';
//                 return responseHelper.error(res, responseData);
//             }
    
//             let userData = await userDbHandler.getUserActiveInactiveDetailsById(req.body.student_id);
//             if (!userData) {
//                 responseData.msg = 'Invalid Student.';
//                 return responseHelper.error(res, responseData);
//             }
    
//             if (req.body.subject.length === 0) {
//                 responseData.msg = "Please select at least one subject for study.";
//                 return responseHelper.error(res, responseData);
//             }
    
//             for (let i = 0; i < req.body.subject.length; i++) {
//                 const element = req.body.subject[i];
//                 const Course = await CourseDbHandler.getcourseDetailsById(element);
//                 if (!Course) {
//                     responseData.msg = "No Such Course exists";
//                     return responseHelper.error(res, responseData);
//                 }
//                 coursedata.push(Course.course_title);
//             }
    
//             if (!req.body.start_time || !req.body.end_time) {
//                 responseData.msg = "Start time and end time are required.";
//                 return responseHelper.error(res, responseData);
//             }
    
           
//             const instructorQuery = { instructor_id: req.body.instructor_id };
//             let getInstructorScheduleList = await InstructorScheduleDbHandler.getscheduleDetailsByQuery(instructorQuery);
//             if (!getInstructorScheduleList.length) {
//                 responseData.msg = "No schedule found for the instructor.";
//                 return responseHelper.error(res, responseData);
//             }
    
//             const [day, month, year] = req.body.date.split(' ');
//             const formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
            


//             const getrejectInvite = {
//                 instructor_id: req.body.instructor_id,
//                 student_id: req.body.student_id,
//                 // start_time: req.body.start_time,
//                 // end_time: req.body.end_time,
//                 date:`${formattedDate}T00:00:00.000+00:00`, 
//                 status: "reject",
//             };
            
         
//             console.log(req.body,"body..............");
            
//             let getInstructorInviterejectList = await InviterequestDbHandler.getinviteDetailsByQuery(getrejectInvite);
            
             
//             if (getInstructorInviterejectList.length!==0) {


//                 const timeSlots = getTimeSlots24hour(req.body.start_time, req.body.end_time, 30);
//             console.log(timeSlots,"timeSlots.......");
            
//                 let updatedInvitess = [];
    
//                 timeSlots.forEach((timeSlot, index) => {
                    
//                     const slotStartTime = timeSlot; 
//                     const slotEndTime = timeSlots[index + 1];
                
//                     if (slotEndTime) {
                   
//                         const normalizedSlotStartTime = slotStartTime.toUpperCase().trim().replace(/\u00A0/g, '').replace(/\s/g, '');
//                         const normalizedSlotEndTime = slotEndTime.toUpperCase().trim().replace(/\u00A0/g, '').replace(/\s/g, '');
                    
//                         const matchinginvitereject = getInstructorInviterejectList.find((invite) => {
//                             // Normalize schedule times by trimming and removing non-breaking spaces
//                             const normalizedInviteStartTime = invite.start_time.toUpperCase().trim().replace(/\u00A0/g, '').replace(/\s/g, '');
//                             const normalizedInviteEndTime = invite.end_time.toUpperCase().trim().replace(/\u00A0/g, '').replace(/\s/g, '');
       
                    
//                 return (
                          
//                             normalizedInviteStartTime === normalizedSlotStartTime &&
//                                 normalizedInviteEndTime === normalizedSlotEndTime
//                             );
//                         });
                  
//               if (matchinginvitereject) {
              
//                 updatedInvitess.push({
//                     start_time: slotStartTime,
//                     end_time: slotEndTime,
//                     date:`${formattedDate}T00:00:00.000+00:00`, 
//                     video_call_id: matchinginvitereject.video_call_id, // Assuming you need to keep track of other properties too
//                     _id: matchinginvitereject._id // Keep the unique identifier for updating
//                 });
//             } else {
//                 console.error("No matching invite found.");
//             }


//         } 
                    
//                 });



//                 console.log(updatedInvitess,"updatedInvitess.........");

//                 for (const invite of updatedInvitess) {
                  
//                     const updateInvite = { status: req.body.status };
                
//                         const updateData = await InviterequestDbHandler.updateinviteByQuery(invite, updateInvite);
//                       if (!updateData) {
//                     responseData.msg = "Failed to update invite request.";
//                     return responseHelper.error(res, responseData);
//                 }
//                 }
                

//          // Prepare email template and send email
//             let templateBody = {
//                 teacher_name: instructorData.name,
//                 student_name: userData.name,
//                 start_time: req.body.start_time,
//                 end_time: req.body.end_time,
//                 date: formattedDate,
//                 subject: coursedata,
//             };
    
//             let emailBody = {
//                 recipientsAddress: instructorData.email,
//                 subject: 'Invite to teach request',
//                 body: templates.inviterequestbystudent(templateBody),
//             };
    
//             await emailService.sendEmail(emailBody);
    
         
//             responseData.msg = `You will receive an email notification when ${instructorData.name} accepts or rejects the invite. Sometimes mails go to the spam folder so please check there too.`;
//             return responseHelper.success(res, responseData);
       









//             }
//     else{

//     // console.log(req.body);

// const formattedDate = convertDateToISO(req.body.date);
// const formattedStartTime = convertTimeTo12Hour(req.body.start_time);
// const formattedEndTime = convertTimeTo12Hour(req.body.end_time);

// const startTime = parseTimeToDate(formattedStartTime);
// const endTime = parseTimeToDate(formattedEndTime);


// const timeSlots = getTimeSlots(startTime, endTime, 30);
// // console.log("30-minute intervals between 12:30 PM and 5:00 PM:", timeSlots);

// const scheduleList = getInstructorScheduleList[0].schedule;


// let updatedSchedules = [];

// // Loop through each time slot and compare with the schedule
// timeSlots.forEach((timeSlot, index) => {
//     // Get current start and end time from the timeSlots
//     const slotStartTime = timeSlot;  // Current start time
//     const slotEndTime = timeSlots[index + 1]; // Next time slot will be the end time

//     if (slotEndTime) {
//         // Normalize slot times by converting to uppercase and removing any non-breaking spaces
//         const normalizedSlotStartTime = slotStartTime.toUpperCase().trim().replace(/\u00A0/g, '').replace(/\s/g, '');
//         const normalizedSlotEndTime = slotEndTime.toUpperCase().trim().replace(/\u00A0/g, '').replace(/\s/g, '');
    
//         const matchingSchedule = scheduleList.find((schedule) => {
//             // Normalize schedule times by trimming and removing non-breaking spaces
//             const normalizedScheduleStartTime = schedule.start_time.toUpperCase().trim().replace(/\u00A0/g, '').replace(/\s/g, '');
//             const normalizedScheduleEndTime = schedule.end_time.toUpperCase().trim().replace(/\u00A0/g, '').replace(/\s/g, '');
    
//             // Check if schedule.date is a Date object and convert it to the desired format
//             const scheduleDate = schedule.date instanceof Date 
//                 ? schedule.date.toISOString().split('T')[0]
//                 : schedule.date.split('T')[0];
    
//             const formattedDateOnly = formattedDate.split('T')[0];
    
// //             console.log(scheduleDate, "schedule date.....");
// //             console.log(formattedDateOnly, "formattedDate date.....");
// //             console.log(normalizedScheduleStartTime, "normalizedScheduleStartTime.....");
// //             console.log(normalizedSlotStartTime, "normalizedSlotStartTime.....");
// //             console.log(normalizedScheduleEndTime, "normalizedScheduleEndTime.....");
// //             console.log(normalizedSlotEndTime, "normalizedSlotEndTime.....");
    

// //             console.log(normalizedScheduleStartTime.length, normalizedScheduleStartTime, "normalizedScheduleStartTime length.....");
// // console.log(normalizedSlotStartTime.length, normalizedSlotStartTime, "normalizedSlotStartTime length.....");
// // console.log(normalizedScheduleEndTime.length, normalizedScheduleEndTime, "normalizedScheduleEndTime length.....");
// // console.log(normalizedSlotEndTime.length, normalizedSlotEndTime, "normalizedSlotEndTime length.....");

//             return (
//                 scheduleDate === formattedDateOnly && 
//                 normalizedScheduleStartTime === normalizedSlotStartTime &&
//                 normalizedScheduleEndTime === normalizedSlotEndTime
//             );
//         });
    
//         // console.log(matchingSchedule, "matchingSchedule..........");
    
//         if (matchingSchedule) {
//             // console.log(`Matching schedule found for slot: ${normalizedSlotStartTime} to ${normalizedSlotEndTime}`);
    
//             // Add the matching schedule to the update list
//             updatedSchedules.push({
//                 start_time: slotStartTime,
//                 end_time: slotEndTime,
//                 date: formattedDate, // Keep date for tracking
//                 video_call_id: matchingSchedule.video_call_id, // Assuming you need to keep track of other properties too
//                 _id: matchingSchedule._id // Keep the unique identifier for updating
//             });
//         } else {
//             console.error("No matching schedule found.");
//         }
//     } 
    
// });


// console.log(updatedSchedules);





// for (const schedule of updatedSchedules) {
//     // Convert start_time and end_time from 'hh:mm a' to 'HH:mm'
//     const normalizedStartTime = moment(schedule.start_time, 'hh:mm A').format('HH:mm');
//     const normalizedEndTime = moment(schedule.end_time, 'hh:mm A').format('HH:mm');

//     // Convert date to the desired format
//     const normalizedDate = moment(schedule.date).utcOffset(0).format('YYYY-MM-DDTHH:mm:ssZ'); // or adjust the format as needed

//     // Create the new invite object
    // const newInvite = {
    //     instructor_id: req.body.instructor_id,
    //     student_id: req.body.student_id,
    //     subject: req.body.subject,
    //     schedule_id: schedule._id, // Assuming you need the schedule_id from the updatedSchedules
    //     status: req.body.status,
    //     start_time: normalizedStartTime, // Formatted start time
    //     end_time: normalizedEndTime, // Formatted end time
    //     date: normalizedDate, // Formatted date
    //     video_call_id: schedule.video_call_id || null // Get video_call_id from schedule
    // };

//     // Call your function to create the invite
//     const inviteData = await InviterequestDbHandler.createinvite(newInvite);
//     if (!inviteData) {
//         const responseData = { msg: "Failed to create invite request." };
//         return responseHelper.error(res, responseData);
//     }
// }

// let templateBody = {
//     teacher_name: instructorData.name,
//     student_name: userData.name,
//     start_time: req.body.start_time,
//     end_time: req.body.end_time,
//     date: formattedDate,
//     subject: coursedata,
// };

// let emailBody = {
//     recipientsAddress: instructorData.email,
//     subject: 'Invite to teach request',
//     body: templates.inviterequestbystudent(templateBody),
// };

// await emailService.sendEmail(emailBody);


// responseData.msg = `You will receive an email notification when ${instructorData.name} accepts or rejects the invite. Sometimes mails go to the spam folder so please check there too.`;
// return responseHelper.success(res, responseData);




//     }
//            } catch (error) {
//             log.error('Failed to create invite request with error:', error);
//             responseData.msg = 'Failed to create invite request.';
//             return responseHelper.error(res, responseData);
//         }
//     },
    
addInviteRequest: async (req, res) => {
    try {
        let responseData = {};
        let coursedata = [];

        // Validate instructor
        let instructorData = await instructorDBHandler.getinstructorActiveInactiveDetailsById(req.body.instructor_id);
        if (!instructorData) {
            responseData.msg = 'Invalid Teacher.';
            return responseHelper.error(res, responseData);
        }

        // Validate student
        let userData = await userDbHandler.getUserActiveInactiveDetailsById(req.body.student_id);
        if (!userData) {
            responseData.msg = 'Invalid Student.';
            return responseHelper.error(res, responseData);
        }

        // Validate subject
        if (req.body.subject.length === 0) {
            responseData.msg = "Please select at least one subject for study.";
            return responseHelper.error(res, responseData);
        }

        for (let i = 0; i < req.body.subject.length; i++) {
            const element = req.body.subject[i];
            const Course = await CourseDbHandler.getcourseDetailsById(element);
            if (!Course) {
                responseData.msg = "No Such Course exists";
                return responseHelper.error(res, responseData);
            }
            coursedata.push(Course.course_title);
        }

        // Validate start and end time
        if (!req.body.start_time || !req.body.end_time) {
            responseData.msg = "Start time and end time are required.";
            return responseHelper.error(res, responseData);
        }

        // Get instructor's schedule
        const instructorQuery = { instructor_id: req.body.instructor_id };
        let getInstructorScheduleList = await InstructorScheduleDbHandler.getscheduleDetailsByQuery(instructorQuery);
        if (!getInstructorScheduleList.length) {
            responseData.msg = "No schedule found for the instructor.";
            return responseHelper.error(res, responseData);
        }

        // Format date
        const [day, month, year] = req.body.date.split(' ');
        const formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;

        // Check for rejected invites
        const getrejectInvite = {
            instructor_id: req.body.instructor_id,
            student_id: req.body.student_id,
            date: `${formattedDate}T00:00:00.000+00:00`, 
            status: "reject",
        };

        let getInstructorInviterejectList = await InviterequestDbHandler.getinviteDetailsByQuery(getrejectInvite);

        // Time slots logic
        const timeSlots = getTimeSlots24hour(req.body.start_time, req.body.end_time, 30);
        console.log(timeSlots, "timeSlots.......");

        let updatedInvitess = [];

        timeSlots.forEach((timeSlot, index) => {
            const slotStartTime = timeSlot; 
            const slotEndTime = timeSlots[index + 1];

            if (slotEndTime) {
                const normalizedSlotStartTime = slotStartTime.toUpperCase().trim().replace(/\u00A0/g, '').replace(/\s/g, '');
                const normalizedSlotEndTime = slotEndTime.toUpperCase().trim().replace(/\u00A0/g, '').replace(/\s/g, '');

                const matchinginvitereject = getInstructorInviterejectList.find((invite) => {
                    const normalizedInviteStartTime = invite.start_time.toUpperCase().trim().replace(/\u00A0/g, '').replace(/\s/g, '');
                    const normalizedInviteEndTime = invite.end_time.toUpperCase().trim().replace(/\u00A0/g, '').replace(/\s/g, '');

                    return (
                        normalizedInviteStartTime === normalizedSlotStartTime &&
                        normalizedInviteEndTime === normalizedSlotEndTime
                    );
                });

                if (matchinginvitereject) {
                    updatedInvitess.push({
                        start_time: slotStartTime,
                        end_time: slotEndTime,
                        date: `${formattedDate}T00:00:00.000+00:00`, 
                        video_call_id: matchinginvitereject.video_call_id,
                        _id: matchinginvitereject._id
                    });
                } else {
                    console.error("No matching invite found for slot:", slotStartTime, "to", slotEndTime);
                    // Create a new invite for the slot
                    updatedInvitess.push({
                        start_time: slotStartTime,
                        end_time: slotEndTime,
                        date: `${formattedDate}T00:00:00.000+00:00`, 
                        status: req.body.status
                    });
                }
            }
        });

        // Log the result
        console.log(updatedInvitess, "updatedInvitess.........");




        // Update invites
        for (const invite of updatedInvitess) {
            if (invite._id) {
                // Update existing invite
                console.log("update part..........");
                
                const updateInvite = { status: req.body.status };
                const updateData = await InviterequestDbHandler.updateinviteByQuery(invite, updateInvite);
                if (!updateData) {
                    responseData.msg = "Failed to update invite request.";
                    return responseHelper.error(res, responseData);
                }
            } else {

                console.log("create part............");
                
                const convertTo24HourFormat = (time) => {
                    const [hours, minutesPart] = time.split(':');
                    const minutes = minutesPart.slice(0, 2);
                    const amPm = minutesPart.slice(2).trim();
                
                    let hour = parseInt(hours, 10);
                
                    if (amPm.toLowerCase() === 'pm' && hour !== 12) {
                        hour += 12;
                    } else if (amPm.toLowerCase() === 'am' && hour === 12) {
                        hour = 0;
                    }
                
                    return `${hour.toString().padStart(2, '0')}:${minutes}`;
                };
                
                // Helper function to extract date in 'YYYY-MM-DD' format
                const formatDate = (date) => {
                    const d = new Date(date);
                    return d.toISOString().split('T')[0]; // Get only the date part (YYYY-MM-DD)
                };

           const scheduleList = getInstructorScheduleList[0].schedule;
           const matchedSchedule = scheduleList.find(schedule => {
    const scheduleStartTime24 = convertTo24HourFormat(schedule.start_time); // Convert to 24-hour format
    const scheduleEndTime24 = convertTo24HourFormat(schedule.end_time); // Convert to 24-hour format
    const scheduleDateFormatted = formatDate(schedule.date); // Convert date to YYYY-MM-DD format

    const inviteDateFormatted = formatDate(invite.date); // Format invite date to YYYY-MM-DD

    // Compare the times and dates after normalization
    return (
        scheduleStartTime24 === invite.start_time && 
        scheduleEndTime24 === invite.end_time && 
        scheduleDateFormatted === inviteDateFormatted
    );
});
                // Create new invite
                const newInvite = {
                    instructor_id: req.body.instructor_id,
                    student_id: req.body.student_id,
                    subject: req.body.subject,
                    schedule_id: matchedSchedule ? matchedSchedule._id : null, // Get schedule_id if available
                    status: req.body.status,
                    start_time: invite.start_time, // Already in 24-hour format from invite
                    end_time: invite.end_time, // Already in 24-hour format from invite
                    date: invite.date, // Formatted date from invite
                    video_call_id: matchedSchedule ? matchedSchedule.video_call_id : null
                };


                console.log(newInvite,"new invite............");
                
                const inviteData = await InviterequestDbHandler.createinvite(newInvite);
                if (!inviteData) {
                    responseData.msg = "Failed to create invite request.";
                    return responseHelper.error(res, responseData);
                }
            }
        }

        // Prepare and send email
        let templateBody = {
            teacher_name: instructorData.name,
            student_name: userData.name,
            start_time: req.body.start_time,
            end_time: req.body.end_time,
            date: formattedDate,
            subject: coursedata,
        };

        let emailBody = {
            recipientsAddress: instructorData.email,
            subject: 'Invite to teach request',
            body: templates.inviterequestbystudent(templateBody),
        };

        await emailService.sendEmail(emailBody);

        // Success response
        responseData.msg = `You will receive an email notification when ${instructorData.name} accepts or rejects the invite. Sometimes mails go to the spam folder so please check there too.`;
        return responseHelper.success(res, responseData);

    } catch (error) {
        console.error('Failed to create invite request with error:', error);
        responseData.msg = 'Failed to create invite request.';
        return responseHelper.error(res, responseData);
    }
},





   cancelInviteRequest :async (req, res) => {
        try {
           
    
            let responseData = {};
    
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
    
          
            let accountDeleted = await InviterequestDbHandler.deleteinviteById(invite_id)
           
           
            if (!accountDeleted) {
                responseData.msg = "Some error";
                return responseHelper.error(res, responseData);
            }
    
          
            responseData.msg = 'Request Canceled Successfully.....';
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('Failed to create Content with error::', error);
            responseData.msg = 'Failed to create Content';
            return responseHelper.error(res, responseData);
        }
    },


    get_All_inviteby_student_ID: async (req, res) => {
        let responseData = {};
        try {
            let user = req.user;
            let id = user.sub;
            
            // Fetch invite details for the student
            const TeacherID=req.body.instructor_id
            const Invitedata = { 
                student_id: id ,
                instructor_id:TeacherID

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

      

        const isDateMatch = new Date(schedule.date).toISOString().slice(0, 10) === new Date(invite.date).toISOString().slice(0, 10);
        const isStartTimeMatch = scheduleStartTime24 === inviteStartTime24;
        const isEndTimeMatch = scheduleEndTime24 === inviteEndTime24;
        const isInstructorIdMatch = scheduleInstructorId === invite.instructor_id._id.toString();

     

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
          
            responseData.msg = 'Failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },


    get_All_inviteby_Only_student_ID_For_Sent_invites: async (req, res) => {
        let responseData = {};
        try {
            let user = req.user;
            let id = user.sub;
            
        
            const Invitedata = { 
                student_id: id 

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

      

        const isDateMatch = new Date(schedule.date).toISOString().slice(0, 10) === new Date(invite.date).toISOString().slice(0, 10);
        const isStartTimeMatch = scheduleStartTime24 === inviteStartTime24;
        const isEndTimeMatch = scheduleEndTime24 === inviteEndTime24;
        const isInstructorIdMatch = scheduleInstructorId === invite.instructor_id._id.toString();

     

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
          
            responseData.msg = 'Failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },

      get_All_inviteby_student_ID_live_classes: async (req, res) => {
        let responseData = {};
        try {
            let user = req.user;
            let id = user.sub;
            
            // Fetch invite details for the student
            const Invitedata = { student_id: id };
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

      

        const isDateMatch = new Date(schedule.date).toISOString().slice(0, 10) === new Date(invite.date).toISOString().slice(0, 10);
        const isStartTimeMatch = scheduleStartTime24 === inviteStartTime24;
        const isEndTimeMatch = scheduleEndTime24 === inviteEndTime24;
        const isInstructorIdMatch = scheduleInstructorId === invite.instructor_id._id.toString();

 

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
      
            responseData.msg = 'Failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    

    get_All_inviteby_student_ID_acceptStatus_live_classes: async (req, res) => {
        let responseData = {};
        try {
            let user = req.user;
            let id = user.sub;
            
            // Fetch invite details for the student
            const Invitedata = { student_id: id ,
                status:"accept"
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

      
        const isDateMatch = new Date(schedule.date).toISOString().slice(0, 10) === new Date(invite.date).toISOString().slice(0, 10);
        const isStartTimeMatch = scheduleStartTime24 === inviteStartTime24;
        const isEndTimeMatch = scheduleEndTime24 === inviteEndTime24;
        const isInstructorIdMatch = scheduleInstructorId === invite.instructor_id._id.toString();

     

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
 
            responseData.msg = 'Failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    


  
teacher_ratting_by_student: async (req, res) => {
    let user = req.user;
    let id = user.sub;
    let responseData = {};


    let startTime = convertTo12HourFormat(req.body.start_time);
    let endTime = convertTo12HourFormat(req.body.end_time);
    let normalizedRequestDate = normalizeDate(req.body.date);

    try {
        let instructorData = await instructorDBHandler.getinstructorDetailsById(req.body.instructor_id);
        if (!instructorData) {
            responseData.msg = 'Invalid Instructor.';
            return responseHelper.error(res, responseData);
        }

        let userData = await userDbHandler.getUserDetailsById(id);
        if (!userData) {
            responseData.msg = 'User profile does not exist.';
            return responseHelper.error(res, responseData);
        }

        // Query to match the instructor
        let query = { instructor_id: req.body.instructor_id };

        // Fetch the schedule document for the instructor
        let scheduleData = await InstructorScheduleDbHandler.getscheduleDetailsByQuery(query);
        if (scheduleData && scheduleData.length > 0) {
            let scheduleList = scheduleData[0].schedule;

            let filteredSchedule = scheduleList.filter(schedule => {
                return (
                    normalizeDate(schedule.date) == normalizedRequestDate &&
                    String(schedule.video_call_id) == req.body.video_call_id
                );
            });

            if (filteredSchedule.length === 0) {
                responseData.msg = 'No matching schedule found.';
                return responseHelper.error(res, responseData);
            }

            // Query to match the instructor and the filtered schedule
            let rattingquery = {
                instructor_id: req.body.instructor_id,
                schedule_id: filteredSchedule[0]._id
            };

            let rattingData = await RattingDbHandler.getrattingDetailsByQuery(rattingquery);
      
            if (rattingData.length === 0) {
                console.log("Create new rating...");

                const newRatting = {
                    instructor_id: req.body.instructor_id,
                    schedule_id: filteredSchedule[0]._id,
                    student_id: [id], // Store the student ID in an array
                    ratting: req.body.ratting,
                };

                const createdRatting = await RattingDbHandler.createratting(newRatting);

                if (!createdRatting) {
                    responseData.msg = "Failed to create rating.";
                    return responseHelper.error(res, responseData);
                }

                // Update instructor's average rating
                await updateInstructorRating(req.body.instructor_id, res, responseData);
            } else {
                console.log("Update existing rating...");

                let currentRating = rattingData[0];
                let currentStudentIds = currentRating.student_id;
                let currentRatingValue = currentRating.ratting;

                let updatedStudentIds = [...currentStudentIds, id];
               console.log(currentRatingValue);
               console.log( currentStudentIds.length);
               console.log( req.body.ratting);
               console.log( updatedStudentIds.length);
               
                        let newRating = (currentRatingValue * currentStudentIds.length + req.body.ratting) / updatedStudentIds.length;
                
                       
                        const updateRatting = {
                            student_id: updatedStudentIds,
                            ratting: newRating
                        };
              const updateRattingdata = await RattingDbHandler.updaterattingByQuery(rattingquery, updateRatting);
                if (!updateRattingdata) {
                    responseData.msg = "Failed to update rating.";
                    return responseHelper.error(res, responseData);
                }

                // Update instructor's average rating
                await updateInstructorRating(req.body.instructor_id, res, responseData);
            }

        } else {
            responseData.msg = 'No schedules found for the given instructor.';
            return responseHelper.error(res, responseData);
        }

    } catch (error) {
     
        responseData.msg = 'Some error occurred.';
        return responseHelper.error(res, responseData);
    }
},


paymentwithsubscription : async (req, res, next) => {
    console.log("Payment process started...");
    console.log("Request body:", req.body);
    console.log("User ID:", req.user.sub);
  
    const userId = req.user.sub;
    let response = {};
  
    try {

       
  
  
      const amountInCents = Math.round(req.body.subscriptiondatavalue.formData.totalprice * 100);

      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents, 
        currency: 'usd',
      });
     
if(req.body.subscriptiondatavalue.paymentid){

    const paymentdatabyId = await paymentModel.getpaymentDetailsById(req.body.subscriptiondatavalue.paymentid);
   
    if (!paymentdatabyId) {
      response.msg = "No Such payment exists"
       return responseHelper.error(res, response);
   }


//    ----------------------------------------------------------------------------------------------------------
//    const { months } = paymentdatabyId.subscription_data;
//    const calculateexpiryDatedata = calculateExpiryDate(paymentdatabyId.updatedAt, months);

//    const qurry={
//     student_id:userId
// }
        
//         const watchrecordingvideodata = await WatchrecordingVideoDbHandler.getwatchrecordingvideosDetailsByQuery(qurry);
//         console.log(watchrecordingvideodata,"watchrecordingvideodata.......");
        
//         if (!watchrecordingvideodata) {
//             response.msg = "No Such Video Recording exists"
//              return responseHelper.error(res, response);
//          }
//         const updatedAtDate = new Date(paymentdatabyId.updatedAt);
//         const expiryDate = new Date( calculateexpiryDatedata.toISOString());
//   console.log(updatedAtDate,"updatedAtDate.....");
//   console.log(expiryDate,"expiryDate.....");
    
//         const filteredWatchRecordingVideoList = watchrecordingvideodata.filter((video) => {
//           const createdAt = new Date(video.created_at);
//           console.log(createdAt,"createdAt...........");
          
//           return createdAt >= updatedAtDate && createdAt <= expiryDate;
//         });
//        console.log(filteredWatchRecordingVideoList);
       
//       const totalWatchTime = calculateTotalWatchTime(filteredWatchRecordingVideoList);
//         const totalWatchTimeInSeconds =convertToSeconds(totalWatchTime);
//         console.log(`Total Watch Time: ${totalWatchTimeInSeconds}`);
//        console.log(`Total payment recording video time:${paymentdatabyId.subscription_data.revisionrecordhour}`);

    //    ------------------------------------------------------------------------------------------------------------------------------------------
         
    
    
    // Update a payment record in your database
          const updateObj = {
            person_id: userId,
            subscription_data: {
                name: req.body.subscriptiondatavalue.formData.name,
                country:  req.body.subscriptiondatavalue.formData.country,
                city: req.body.subscriptiondatavalue.formData.city,
                state:req.body.subscriptiondatavalue.formData.state,
                address_1:req.body.subscriptiondatavalue.formData.address_1,
                address_2: req.body.subscriptiondatavalue.formData.address_2,
                email:req.body.subscriptiondatavalue.formData.email,
                phone_number: req.body.subscriptiondatavalue.formData.phone_number,
                zip_code :req.body.subscriptiondatavalue.formData.zip_code,
                totalprice : req.body.subscriptiondatavalue.formData.totalprice,
                revisionrecordhour : req.body.subscriptiondatavalue.formData.revisionrecordhour,
                learninghours: req.body.subscriptiondatavalue.formData.learninghours,
                totalrevisionrecordhour : Number(paymentdatabyId.subscription_data.totalrevisionrecordhour) + Number(req.body.subscriptiondatavalue.formData.revisionrecordhour),
                totallearninghours: Number(paymentdatabyId.subscription_data.totallearninghours) + Number(req.body.subscriptiondatavalue.formData.learninghours),
                status:req.body.subscriptiondatavalue.formData.status,
                months:req.body.subscriptiondatavalue.formData.months,
               },
            trans_id: paymentIntent.id,
          };
      
    console.log(updateObj,"updateObj......");
    const updatepayment = await paymentModel.updatepaymentDetailsById(req.body.subscriptiondatavalue.paymentid ,updateObj);
    if (!updatepayment) {
      console.error('Error while updating payment record');
      return next(httpErrors(400, { "apiStatus": "Failure", "msg": "Payment record update failed." }));
    }

    const clientSecret = paymentIntent.client_secret;
    console.log("Client Secret:", clientSecret);

    // Sending the client secret back to the client for further processing
    response.data = clientSecret;
    response.msg = "Data fetched successfully";
    return responseHelper.success(res, response);
}
else{

       // Create a payment record in your database
       const paymentdata = await paymentModel.getpaymentDetailsByQuery({person_id:userId});

       console.log(paymentdata);
       
       if (paymentdata.length==0) {

console.log("first create...............");

        // first time new subscription create
        const postObj = {
            person_id: userId,
            subscription_data: {
                name: req.body.subscriptiondatavalue.formData.name,
                country:  req.body.subscriptiondatavalue.formData.country,
                city: req.body.subscriptiondatavalue.formData.city,
                state:req.body.subscriptiondatavalue.formData.state,
                address_1:req.body.subscriptiondatavalue.formData.address_1,
                address_2: req.body.subscriptiondatavalue.formData.address_2,
                email:req.body.subscriptiondatavalue.formData.email,
                phone_number: req.body.subscriptiondatavalue.formData.phone_number,
                zip_code :req.body.subscriptiondatavalue.formData.zip_code,
                totalprice : req.body.subscriptiondatavalue.formData.totalprice,
                revisionrecordhour :req.body.subscriptiondatavalue.formData.revisionrecordhour,
                learninghours :req.body.subscriptiondatavalue.formData.learninghours,
                totalrevisionrecordhour :req.body.subscriptiondatavalue.formData.revisionrecordhour,
                totallearninghours :req.body.subscriptiondatavalue.formData.learninghours,
                status:req.body.subscriptiondatavalue.formData.status,
                months:req.body.subscriptiondatavalue.formData.months,
               },
            trans_id: paymentIntent.id,
          };
      
    console.log(postObj,"postObj......");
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
    return responseHelper.success(res, response);;
      }
      else{


        console.log("after expire create............");
        
        // when subscription expire then new subscription create
         const lastpaymentdata = paymentdata[paymentdata.length-1];
     
// Convert updatedAt to the required format
const updatedAtDate = new Date(lastpaymentdata.updatedAt);  // Example: '2024-06-11T09:37:00.741+00:00'
const formattedUpdatedAt = resetTimeToMidnight(new Date(updatedAtDate)).toISOString();  // Formats to '2024-06-11T00:00:00.000Z'

// Add months to the updatedAt to calculate expiry date
const monthsToAdd = lastpaymentdata.subscription_data.months;
const expiryDate = new Date(updatedAtDate);
expiryDate.setMonth(expiryDate.getMonth() + monthsToAdd);

// Convert expiryDate to the desired format
const formattedExpiryDate = resetTimeToMidnight(expiryDate).toISOString();  // Formats to '2024-XX-XXT00:00:00.000Z'

console.log(`UpdatedAt Date: ${formattedUpdatedAt}`);  // e.g., '2024-06-11T00:00:00.000Z'
console.log(`Expiry Date: ${formattedExpiryDate}`);   // e.g., '2024-10-11T00:00:00.000Z'
   const Invitedata = { student_id: userId ,
    status:"accept"
};
const getInstructorInviteAceptList = await InviterequestDbHandler.getinviteDetailsByQuery(Invitedata);
const formattedUpdatedAtDate = new Date(formattedUpdatedAt);
const formattedExpiryDateDate = new Date(formattedExpiryDate);
const filteredList = getInstructorInviteAceptList.filter(invite => {
    const inviteDate = new Date(invite.date);
    return inviteDate >= formattedUpdatedAtDate && inviteDate <= formattedExpiryDateDate;
});
// Function to calculate the total hours between start_time and end_time
const calculateTotalHours = (invites) => {
    let totalHours = 0;

    invites.forEach(invite => {
        // Create Date objects for start_time and end_time
        const startDateTime = new Date(`${invite.date.toISOString().split('T')[0]}T${invite.start_time}`);
        const endDateTime = new Date(`${invite.date.toISOString().split('T')[0]}T${invite.end_time}`);

        // Calculate the difference in milliseconds
        const timeDifference = endDateTime - startDateTime;

        // Convert milliseconds to hours and add to total
        totalHours += timeDifference / (1000 * 60 * 60); // Convert to hours
    });

    return totalHours;
};

// Calculate total hours for filteredList
const totalInviteHours = calculateTotalHours(filteredList);

console.log("Total Hours:", totalInviteHours);


        const postObj = {
            person_id: userId,
            subscription_data: {
                name: req.body.subscriptiondatavalue.formData.name,
                country:  req.body.subscriptiondatavalue.formData.country,
                city: req.body.subscriptiondatavalue.formData.city,
                state:req.body.subscriptiondatavalue.formData.state,
                address_1:req.body.subscriptiondatavalue.formData.address_1,
                address_2: req.body.subscriptiondatavalue.formData.address_2,
                email:req.body.subscriptiondatavalue.formData.email,
                phone_number: req.body.subscriptiondatavalue.formData.phone_number,
                zip_code :req.body.subscriptiondatavalue.formData.zip_code,
                totalprice : req.body.subscriptiondatavalue.formData.totalprice,
                revisionrecordhour :req.body.subscriptiondatavalue.formData.revisionrecordhour,
                learninghours :req.body.subscriptiondatavalue.formData.learninghours,
                totalrevisionrecordhour :req.body.subscriptiondatavalue.formData.revisionrecordhour,
                totallearninghours :Number(totalInviteHours) + Number(req.body.subscriptiondatavalue.formData.learninghours),
                status:req.body.subscriptiondatavalue.formData.status,
                months:req.body.subscriptiondatavalue.formData.months,
               },
            trans_id: paymentIntent.id,
          };
      
    console.log(postObj,"postObj......");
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
    


}
 



   

}

 
    } catch (error) {
      console.error("Error during payment processing:", error.message);
      response.msg = error.message;
      return responseHelper.error(res, response);
    }
  },



  get_all_payment_byId: async (req, res) => {

    try {
        let responseData = {};
        const userId = req.user.sub;
const qurry={
    person_id:userId
}
        
        const paymentdata = await paymentModel.getpaymentDetailsByQuery(qurry);
         if (!paymentdata) {
            responseData.msg = "No Such payment exists"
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


get_single_payment_for_upgradeplan: async (req, res) => {

    try {
        let responseData = {};
        const id = req.params._id;

        console.log(id,"payment id.............");
        
        const paymentdata = await paymentModel.getpaymentDetailsById(id);
         if (!paymentdata) {
            responseData.msg = "No Such payment exists"
            return responseHelper.error(res, responseData);
        };

        console.log(paymentdata,"paymentdata .............");
        
        responseData.msg = "Data Fetched Successfully .";
        responseData.data = paymentdata;
        return responseHelper.success(res, responseData);
    } catch (error) {
        log.error('failed to fetch  recordingvideo data with error::', error);
        responseData.msg = 'failed to fetch recordingvideo data'
        return responseHelper.error(res, responseData);
    }
},


getallwatchrecordingvideobystudentId: async (req, res) => {

    try {
        let responseData = {};
        const userId = req.user.sub;
const qurry={
    student_id:userId
}
        
        const watchrecordingvideodata = await WatchrecordingVideoDbHandler.getwatchrecordingvideosDetailsByQuery(qurry);
         if (!watchrecordingvideodata) {
            responseData.msg = "No Such Recording Video exists"
            return responseHelper.error(res, responseData);
        }
        responseData.msg = "Data Fetched Successfully .";
        responseData.data = watchrecordingvideodata;
        return responseHelper.success(res, responseData);
    } catch (error) {
        log.error('failed to fetch  recordingvideo data with error::', error);
        responseData.msg = 'failed to fetch recordingvideo data'
        return responseHelper.error(res, responseData);
    }
},


postwatchrecprdingvideo: async (req, res) => {

    try {
        let responseData = {};
        const userId = req.user.sub;

    const postObj = {
        student_id: userId,
        recordingvideo_id: req.body.recordingvideo_id
   
      };
  
console.log(postObj,"postObj......");
const watchrecordingvideo = await WatchrecordingVideoDbHandler.createwatchrecordingvideos(postObj);
if (!watchrecordingvideo) {
  console.error('Error while creating watch recording video');
  return next(httpErrors(400, { "apiStatus": "Failure", "msg": "Watch record creation failed." }));
}

responseData.data = watchrecordingvideo;
responseData.msg = "Data fetched successfully";
return responseHelper.success(res, responseData);
    } catch (error) {
        log.error('failed to fetch  recordingvideo data with error::', error);
        responseData.msg = 'failed to fetch recordingvideo data'
        return responseHelper.error(res, responseData);
    }
},


 





};