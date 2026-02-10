
'use strict';
const logger = require('../../../services/logger');
const log = new logger('instructorScheduleController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const moment = require('moment'); // Ensure you have moment.js for easier date manipulation
const InstructorScheduleDbHandler = dbService.schedule;
const APP_ID = "56a25360a4c9452a9ac64c637dffb77d";
const APP_CERTIFICATE = "1b3a64e2c4f04a8399222a25cc31752e";
const { RtcTokenBuilder, RtcRole, RtmRole, RtmTokenBuilder } = require("agora-access-token");
const InviteDbHandler = dbService.Invite;
function convertToAmPmFormat(time24) {
    const [hours, minutes] = time24.split(':');
    const parsedHours = parseInt(hours, 10);
    
    const amPmTime = new Date(0, 0, 0, parsedHours, parseInt(minutes, 10), 0)
        .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
        .toUpperCase();  // Convert to uppercase

    return amPmTime;
};
function formatDate(inputDate) {
    const date = new Date(inputDate);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Month is zero-based
    const year = date.getFullYear().toString().slice(-2);

    return `${day}/${month}/${year}`;
}
function convertTo24HourFormat(time) {
    const [hours, minutes, modifier] = time.split(/[: ]/);
    let hours24 = parseInt(hours, 10);

    if (modifier === 'PM' && hours24 !== 12) {
        hours24 += 12;
    } else if (modifier === 'AM' && hours24 === 12) {
        hours24 = 0;
    }

    return `${hours24.toString().padStart(2, '0')}:${minutes}:00`;
}
function convertTo24HourFormathhmm(time) {
  return time.split(':').slice(0, 2).join(':');
}
module.exports = {
    get_all_instructor_InstructorSchedule: async (req, res) => {
        let responseData = {};
        try {
            let getInstructorScheduleList = await InstructorScheduleDbHandler.getscheduleDetailsByQuery({});
            responseData.msg = "Data fetched successfully.";
            responseData.data = getInstructorScheduleList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },

 
   
    // get_single_instructor_InstructorScheduleBYId: async (req, res) => {
    //     let responseData = {};
    //     try {

    //         let instructor = req.instructor ;
    //         let id = instructor.sub;
    //         const InstructorSchedule = {
               
    //             instructor_id: id,
              
    //         };
        
    //         const instructorQuery = { instructor_id: InstructorSchedule.instructor_id };
          
    //         let getInstructorScheduleList = await InstructorScheduleDbHandler.getscheduleDetailsByQuery(instructorQuery);
     
    //         responseData.msg = "Data fetched successfully.";
    //         responseData.data = getInstructorScheduleList;
    //         return responseHelper.success(res, responseData);
    //     } catch (error) {
    //         log.error('failed to fetch data with error::', error);
    //         responseData.msg = 'failed to fetch data';
    //         return responseHelper.error(res, responseData);
    //     }
    // },
   
   
    get_single_instructor_InstructorScheduleBYId: async (req, res) => {
        let responseData = {};
        try {
            let instructor = req.instructor;
            let id = instructor.sub;
            const InstructorSchedule = {
                instructor_id: id,
            };
    
            const instructorQuery = { instructor_id: InstructorSchedule.instructor_id };
            let getInstructorScheduleList = await InstructorScheduleDbHandler.getscheduleDetailsByQuery(instructorQuery);
    
            // Define the date range
            const today = moment().startOf('day'); // Start of today
            const oneWeekFromToday = moment().add(7, 'days').endOf('day'); // End of one week from today
    
            // Filter the schedules
            let filteredScheduleList = getInstructorScheduleList.filter(schedule => {
                return schedule.schedule.some(sch => {
                    let scheduleDate = moment(sch.date);
                    return scheduleDate.isBetween(today, oneWeekFromToday, null, '[]');
                });
            }).map(schedule => ({
                ...schedule,
                schedule: schedule.schedule.filter(sch => {
                    let scheduleDate = moment(sch.date);
                    return scheduleDate.isBetween(today, oneWeekFromToday, null, '[]');
                })
            }));
    
         
    
            responseData.msg = "Data fetched successfully.";
            responseData.data = filteredScheduleList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    }

    ,
    
    
   
   
   
   
   
    // update_instructor_InstructorSchedule: async (req, res) => {
    //     console.log(req.body, "body.............");
    
    //     try {
    //         let responseData = {};
    //         let instructor = req.instructor;
    //         let id = instructor.sub;
    //         console.log(id, "id...............");
    
    //         let scheduleSet = new Set();
    
    //         // Iterate over each schedule to validate times and uniqueness
    //         for (let schedule of req.body) {
    //             const dateObj = new Date(schedule.date);
    //             const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    //             const date = daysOfWeek[dateObj.getDay()];
    //             const { start_time, end_time } = schedule;
    
    //             // Parse the times for comparison
    //             const startTime = new Date(`1970-01-01T${convertTo24HourFormat(start_time)}Z`);
    //             const endTime = new Date(`1970-01-01T${convertTo24HourFormat(end_time)}Z`);
    
    //             // Validate that end_time is greater than start_time
    //             if (endTime <= startTime) {
    //                 responseData.msg = `End time must be greater than start time for schedule on ${date}.`;
    //                 return responseHelper.error(res, responseData);
    //             }
    
    //             // Create a unique identifier for each schedule based on date, start_time, and end_time
    //             let scheduleIdentifier = `${date}-${convertTo24HourFormat(start_time)}-${convertTo24HourFormat(end_time)}`;
    
    //             // Check if this schedule identifier already exists
    //             if (scheduleSet.has(scheduleIdentifier)) {
    //                 responseData.msg = `Duplicate schedule found for date ${date} with start time ${start_time} and end time ${end_time}.`;
    //                 return responseHelper.error(res, responseData);
    //             }
    
    //             // Add the identifier to the set
    //             scheduleSet.add(scheduleIdentifier);
    //         }
    
    //         const newInstructorSchedule = {
    //             instructor_id: id,
    //             schedule: req.body
    //         };
    //         console.log(newInstructorSchedule, "newInstructorSchedule...............");
    
    //         const instructorQuery = { instructor_id: id };
    //         const existingSchedules = await InstructorScheduleDbHandler.getscheduleDetailsByQuery(instructorQuery);
    
    //         if (existingSchedules.length == 0) {
    //             const createdInstructorSchedule = await InstructorScheduleDbHandler.createschedule(newInstructorSchedule);
    
    //             if (!createdInstructorSchedule) {
    //                 responseData.msg = "Failed to create Instructor Schedule.";
    //                 return responseHelper.error(res, responseData);
    //             }
    
    //             log.info('InstructorSchedule created in the database collection', createdInstructorSchedule);
    //             responseData.msg = "Instructor created Schedule successfully.";
    //             return responseHelper.success(res, responseData);
    //         } else {
    //             const updatedInstructorSchedule = await InstructorScheduleDbHandler.updatescheduleByQuery(instructorQuery, newInstructorSchedule);
    
    //             if (!updatedInstructorSchedule) {
    //                 responseData.msg = "Instructor Schedule not found";
    //                 return responseHelper.error(res, responseData);
    //             }
    
    //             log.info('InstructorSchedule updated in the database collection', updatedInstructorSchedule);
    //             responseData.msg = "Instructor Schedule updated successfully.";
    //             return responseHelper.success(res, responseData);
    //         }
    //     } catch (error) {
    //         log.error('Failed to create InstructorSchedule with error:', error);
    //         responseData.msg = 'Failed to create Instructor Schedule.';
    //         return responseHelper.error(res, responseData);
    //     }
    // },
    
    update_instructor_InstructorSchedule: async (req, res) => {
      
    
        try {
            let responseData = {};
            let instructor = req.instructor;
            let id = instructor.sub;
       
    
            let scheduleSet = new Set();
    

            console.log(req.body,"req.body..............");
            
            // Iterate over each schedule to validate times and uniqueness
            for (let schedule of req.body) {
                const dateObj = new Date(schedule.date);
                const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                const date = daysOfWeek[dateObj.getDay()];
                const { start_time, end_time } = schedule;
    
                // Parse the times for comparison
                const startTime = new Date(`1970-01-01T${convertTo24HourFormat(start_time)}Z`);
                const endTime = new Date(`1970-01-01T${convertTo24HourFormat(end_time)}Z`);
    
                // Validate that end_time is greater than start_time
                if (endTime <= startTime) {
                    responseData.msg = `End time must be greater than start time for schedule on ${date}.`;
                    return responseHelper.error(res, responseData);
                }
    
                // Validate that the duration does not exceed 30 minutes
                const durationInMinutes = (endTime - startTime) / 60000; // Convert milliseconds to minutes
                if (durationInMinutes > 30) {
                    responseData.msg = `The time slot for ${date} from ${start_time} to ${end_time} exceeds 30 minutes.`;
                    return responseHelper.error(res, responseData);
                }
    
                // Create a unique identifier for each schedule based on date, start_time, and end_time
                let scheduleIdentifier = `${date}-${convertTo24HourFormat(start_time)}-${convertTo24HourFormat(end_time)}`;
    
                // Check if this schedule identifier already exists
                if (scheduleSet.has(scheduleIdentifier)) {
                    // responseData.msg = `Duplicate schedule found for date ${date} with start time ${start_time} and end time ${end_time}.`;
                    responseData.msg = `Duplicate schedule found for ${date} with start time ${start_time}.`;
                    return responseHelper.error(res, responseData);
                }
    
                // Add the identifier to the set
                scheduleSet.add(scheduleIdentifier);


                const Invitedataquery = {
                    instructor_id: id,
                    start_time:  convertTo24HourFormathhmm(convertTo24HourFormat(schedule.start_time)),
                    end_time: convertTo24HourFormathhmm(convertTo24HourFormat(schedule.end_time)),
                    date:dateObj
                };
        console.log(Invitedataquery,"Invitedataquery........");
        console.log(schedule.video_call_id,"video call id.........");
       const updatedata={
        video_call_id:schedule.video_call_id

       }
                let getInviteList = await InviteDbHandler.updateinviteByQuery(Invitedataquery,updatedata);

                console.log(getInviteList,"getInviteList..............");
                
                if (!getInviteList || getInviteList.length === 0) {
                    responseData.msg = "Failed to get Invite.";
                    return responseHelper.error(res, responseData);
                }
        





            }
    
            const newInstructorSchedule = {
                instructor_id: id,
                schedule: req.body
            };
          
    
            const instructorQuery = { instructor_id: id };
            const existingSchedules = await InstructorScheduleDbHandler.getscheduleDetailsByQuery(instructorQuery);
    
            if (existingSchedules.length == 0) {
                const createdInstructorSchedule = await InstructorScheduleDbHandler.createschedule(newInstructorSchedule);
    
                if (!createdInstructorSchedule) {
                    responseData.msg = "Failed to create Instructor Schedule.";
                    return responseHelper.error(res, responseData);
                }
    
                log.info('InstructorSchedule created in the database collection', createdInstructorSchedule);
                responseData.msg = "Instructor created Schedule successfully.";
                return responseHelper.success(res, responseData);
            } else {
                const updatedInstructorSchedule = await InstructorScheduleDbHandler.updatescheduleByQuery(instructorQuery, newInstructorSchedule);
    
                if (!updatedInstructorSchedule) {
                    responseData.msg = "Instructor Schedule not found";
                    return responseHelper.error(res, responseData);
                }
    
                log.info('InstructorSchedule updated in the database collection', updatedInstructorSchedule);
                responseData.msg = "Instructor Schedule updated successfully.";
                return responseHelper.success(res, responseData);
            }
        } catch (error) {
            log.error('Failed to create InstructorSchedule with error:', error);
            responseData.msg = 'Failed to create Instructor Schedule.';
            return responseHelper.error(res, responseData);
        }
    },
    
    
    
    get_admin_single_InstructorSchedule: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const InstructorSchedule = await InstructorScheduleDbHandler.getscheduleDetailsById(_id);
            if (!InstructorSchedule) {
                responseData.msg = "No Such Instructor Schedule exists."
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = InstructorSchedule;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  InstructorSchedule data with error::', error);
            responseData.msg = 'failed to fetch Instructor Schedule data.'
            return responseHelper.error(res, responseData);
        }
    },
    update_admin_InstructorSchedule: async (req, res) => {
        try {
            log.info('Received request for update InstructorSchedule:', req.body);
            let responseData = {};
            const _id = req.params._id;
    
            const updateInstructorSchedule = {
                schedule_title: req.body.schedule_title,
                instructor_id: req.body.instructor_id,
                discription: req.body.discription,
                start_date: req.body.start_date,
                end_date: req.body.end_date,
                start_time:convertToAmPmFormat(req.body.start_time) ,
                end_time: convertToAmPmFormat(req.body.end_time),
                duration: req.body.duration,
            };
    
     
            
    
            const updatedInstructorSchedule = await InstructorScheduleDbHandler.updatescheduleDetailsById(_id, updateInstructorSchedule);
    
            if (!updatedInstructorSchedule) {
                responseData.msg = "Instructor Schedule not found";
                return responseHelper.error(res, responseData);
            }
    
            log.info('InstructorSchedule updated in the database collection', updatedInstructorSchedule);
            responseData.msg = "Instructor Schedule updated successfully.";
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('Failed to update InstructorSchedule with error:', error);
            responseData.msg = 'Failed to update Instructor Schedule.';
            return responseHelper.error(res, responseData);
        }
    },
    delete_InstructorSchedule_Account : async (req,res) =>{
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.user);
        let responseData = {};
        try {
            let userData = await InstructorScheduleDbHandler.getscheduleDetailsById(id);
            if(!userData) {
                responseData.msg = `account does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let accountDeleted = await InstructorScheduleDbHandler.deletescheduleById(id)
            if(!accountDeleted) {
                responseData.msg = `error while deleting the account.`;
                return responseHelper.error(res, responseData);
            }
    
            responseData.msg = `Instructor Schedule Deleted Sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    },


    generateAgoraToken: async (req, res) =>
        // req, resp
      
        {
          const generateAgoraChannelName = () => {
          
    
            const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
            let channelName = "";
    
            for (let i = 0; i < 16; i++) {
              channelName += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
            }
    
            return channelName;
          };
          let responseData = {};
          const appID = APP_ID;
          const appCertificate = APP_CERTIFICATE;
          const channelName = generateAgoraChannelName();
          const uid = 123456; // The user ID for which the token will be generated
          const role = RtcRole.PUBLISHER; // The role of the user
          const expirationTimeInSeconds = 3600; // The token's expiration time in seconds
    
          const token = RtcTokenBuilder.buildTokenWithAccount(
            appID,
            appCertificate,
            channelName,
            uid,
            role,
            Math.floor(Date.now() / 1000) + expirationTimeInSeconds
          );
    
          console.log({ rtcToken: token, channelName });
          const Agoradata={ rtcToken: token, channelName }
          responseData.msg = "Data Fetched Successfully.";
          responseData.data = Agoradata;
          return responseHelper.success(res, responseData);
        },

        setagorasessionforstartsession: async (req, res) => {
            try {
                let responseData = {};
                let instructor = req.instructor;
                let instructor_id = instructor.sub;
                const videoCallIdFromBody = req.body.video_call_id; // video_call_id from the request body
                
                console.log(req.body, "body..............");
                
                // Query to get the schedules based on instructor_id
                const ScheduleQuery = { instructor_id: instructor_id };
                const existingSchedules = await InstructorScheduleDbHandler.getscheduleDetailsByQuery(ScheduleQuery);
        
                // If no schedules found
                if (!existingSchedules || existingSchedules.length === 0) {
                    responseData.msg = "Instructor Schedule not found";
                    return responseHelper.error(res, responseData);
                }
        
                // Find the schedule that matches the provided video_call_id
                const matchingScheduleIndex = existingSchedules[0].schedule.findIndex(schedule => 
                    schedule.video_call_id === videoCallIdFromBody
                );
        
                if (matchingScheduleIndex === -1) {
                    responseData.msg = "No schedule found with the provided video_call_id.";
                    return responseHelper.error(res, responseData);
                }
        
                // Update the schedule's agoraToken and agorachannelName
                existingSchedules[0].schedule[matchingScheduleIndex].agoraToken = req.body.agoraToken;
                existingSchedules[0].schedule[matchingScheduleIndex].agorachannelName = req.body.agorachannelName;
        
                // Update the schedule in the database
                const updatedInstructorSchedule = await InstructorScheduleDbHandler.updatescheduleDetailsById(
                    existingSchedules[0]._id, 
                    { schedule: existingSchedules[0].schedule }
                );
        
                if (!updatedInstructorSchedule) {
                    responseData.msg = "Failed to update the Instructor Schedule.";
                    return responseHelper.error(res, responseData);
                }
        
                // Query to fetch invite details
                const Invitedataquery = {
                    instructor_id: instructor_id,
                    video_call_id: videoCallIdFromBody,
                    status: "accept"
                };
        
                let getInviteList = await InviteDbHandler.getinviteDetailsByQuery(Invitedataquery);
                if (!getInviteList || getInviteList.length === 0) {
                    responseData.msg = "Failed to get Invite.";
                    return responseHelper.error(res, responseData);
                }
        
                // Update agoraToken and agorachannelName in all objects of getInviteList
                getInviteList = getInviteList.map(invite => {
                    invite.agoraToken = req.body.agoraToken;
                    invite.agorachannelName = req.body.agorachannelName;
                    return invite;
                });
        
                // Save the updated invite details for each entry in the list
                const updatePromises = getInviteList.map(async invite => {
                    return await InviteDbHandler.updateinviteDetailsById(
                        invite._id,
                        { 
                            agoraToken: req.body.agoraToken, 
                            agorachannelName: req.body.agorachannelName 
                        }
                    );
                });
        
                // Wait for all updates to complete
                const updatedInvites = await Promise.all(updatePromises);
        
                // Check if all updates were successful
                if (!updatedInvites.every(invite => invite)) {
                    responseData.msg = "Failed to update some Invites.";
                    return responseHelper.error(res, responseData);
                }
        
                responseData.msg = "Instructor Schedule and all Invites updated successfully.";
                responseData.data = getInviteList;
                return responseHelper.success(res, responseData);
        
            } catch (error) {
                console.error('Failed to update InstructorSchedule with error:', error);
                responseData.msg = 'Failed to update Instructor Schedule.';
                return responseHelper.error(res, responseData);
            }
        },
        
        
        
         
};