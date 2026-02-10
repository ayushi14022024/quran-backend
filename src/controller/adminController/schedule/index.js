
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminScheduleController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const InstructorScheduleDbHandler = dbService.schedule;
const moment = require('moment'); 
// function convertToAmPmFormat(time24) {
//     const [hours, minutes] = time24.split(':');
//     const parsedHours = parseInt(hours, 10);
    
//     const amPmTime = new Date(0, 0, 0, parsedHours, parseInt(minutes, 10), 0)
//         .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
//         .toUpperCase();  // Convert to uppercase

//     return amPmTime;
// };


function convertToAmPmFormat(timeString) {
    const [hoursStr, minutesStr] = timeString.split(':');
    let hours = parseInt(hoursStr);
    const minutes = parseInt(minutesStr);

    const period = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12; // Convert 0 to 12 for AM times

    return `${hours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

// function convertToMinutesSinceMidnight(timeString) {
//     // Extract hours, minutes, and AM/PM indicator from the time string
//     const [time, period] = timeString.split(' ');
//     const [hoursStr, minutesStr] = time.split(':');
    
//     // Convert hours and minutes to numbers
//     let hours = parseInt(hoursStr);
//     const minutes = parseInt(minutesStr);

//     // Adjust hours for PM times (except for 12 PM) by adding 12
//     if (period.toUpperCase() === 'PM' && hours !== 12) {
//         hours += 12;
//     }

//     // Adjust hours for midnight (12 AM)
//     if (period.toUpperCase() === 'AM' && hours === 12) {
//         hours = 0;
//     }

//     // Calculate total minutes since midnight
//     const totalMinutes = hours * 60 + minutes;
//     return totalMinutes;
// }


function convertToMinutesSinceMidnight(timeString) {
    if (!timeString) {
        throw new Error('Time string is undefined or null');
    }

    // Check if the time is in 24-hour format (no AM/PM)
    if (timeString.includes(' ')) {
        const [time, period] = timeString.split(' ');
        const [hoursStr, minutesStr] = time.split(':');
        let hours = parseInt(hoursStr);
        const minutes = parseInt(minutesStr);

        if (isNaN(hours) || isNaN(minutes)) {
            throw new Error('Hours or minutes are not valid numbers');
        }

        if (period.toUpperCase() === 'PM' && hours !== 12) {
            hours += 12;
        }

        if (period.toUpperCase() === 'AM' && hours === 12) {
            hours = 0;
        }

        return hours * 60 + minutes;
    } else {
        const [hoursStr, minutesStr] = timeString.split(':');
        let hours = parseInt(hoursStr);
        const minutes = parseInt(minutesStr);

        if (isNaN(hours) || isNaN(minutes)) {
            throw new Error('Hours or minutes are not valid numbers');
        }

        return hours * 60 + minutes;
    }
}


function formatDate(inputDate) {
    const date = new Date(inputDate);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Month is zero-based
    const year = date.getFullYear().toString().slice(-2);

    return `${day}/${month}/${year}`;
}

module.exports = {
    get_all_admin_InstructorSchedule: async (req, res) => {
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
    get_all_admin_InstructorScheduleById: async (req, res) => {
        let responseData = {};
        try {

            let id = req.params._id;
            const InstructorSchedule = {
               
                instructor_id: id,
              
            };
    
            const instructorQuery = { instructor_id: InstructorSchedule.instructor_id };
            // const existingSchedules = await InstructorScheduleDbHandler.getscheduleDetailsByQuery(instructorQuery);
            let getInstructorScheduleList = await InstructorScheduleDbHandler.getscheduleDetailsByQuery(instructorQuery);
            responseData.msg = "Data fetched successfully.";
            responseData.data = getInstructorScheduleList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    get_single_admin_InstructorScheduleBYId: async (req, res) => {
        let responseData = {};
        try {
            let id = req.params._id;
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
            });
    
            responseData.msg = "Data fetched successfully.";
            responseData.data = filteredScheduleList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    add_admin_InstructorSchedule: async (req, res) => {
        try {
            let responseData = {};
          
            if(req.body.duration <= 0){
                responseData.msg = "End time must be greater than Start time.";
                return responseHelper.error(res, responseData);
            }
            const newInstructorSchedule = {
                schedule_title: req.body.schedule_title,
                instructor_id: req.body.instructor_id,
                discription: req.body.discription,
                start_date: req.body.start_date,
                end_date: req.body.end_date,
                start_time: convertToAmPmFormat(req.body.start_time),
                end_time: convertToAmPmFormat(req.body.end_time),
                duration: req.body.duration,
            };
    
            // Retrieve existing schedules for the same instructor
            const instructorQuery = { instructor_id: newInstructorSchedule.instructor_id };
            const existingSchedules = await InstructorScheduleDbHandler.getscheduleDetailsByQuery(instructorQuery);
    
            // Check for overlap with each existing schedule
            let hasOverlap = false;
            for (const existingSchedule of existingSchedules) {
                const startdateOnlyString = new Date(existingSchedule.start_date).toISOString().split('T')[0];
                const enddateOnlyString = new Date(existingSchedule.end_date).toISOString().split('T')[0];
    
                const newStartDateString = newInstructorSchedule.start_date.split('T')[0];
                const newEndDateString = newInstructorSchedule.end_date.split('T')[0];
    
                const existingStartTime = convertToMinutesSinceMidnight(existingSchedule.start_time);
                const existingEndTime = convertToMinutesSinceMidnight(existingSchedule.end_time);
    
                const newStartTime = convertToMinutesSinceMidnight(newInstructorSchedule.start_time);
                const newEndTime = convertToMinutesSinceMidnight(newInstructorSchedule.end_time);
   
                if (
                    newStartDateString === startdateOnlyString &&
                    newEndDateString === enddateOnlyString &&
                    ((newStartTime >= existingStartTime && newStartTime < existingEndTime) ||
                    (existingStartTime >= newStartTime && existingStartTime < newEndTime))
                ) {
                    // If there's an overlap, set the flag and break the loop
                    hasOverlap = true;
                    break;
                }
            }
    
            // Check if there was any overlap detected
            if (hasOverlap) {
                responseData.msg = "This time slot is already booked for this instructor.";
                return responseHelper.error(res, responseData);
            }

            // If no overlap was found, proceed with creating the new schedule
            const createdInstructorSchedule = await InstructorScheduleDbHandler.createschedule(newInstructorSchedule);
    
            if (!createdInstructorSchedule) {
                responseData.msg = "Failed to create Instructor Schedule.";
                return responseHelper.error(res, responseData);
            }
    
            log.info('InstructorSchedule created in the database collection', createdInstructorSchedule);
            responseData.msg = "Instructor created Schedule successfully.";
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('Failed to create InstructorSchedule with error:', error);
            responseData.msg = 'Failed to create Instructor Schedule.';
            return responseHelper.error(res, responseData);
        }
    }
    ,
    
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
    // update_admin_InstructorSchedule: async (req, res) => {
    //     try {
    //         log.info('Received request for update InstructorSchedule:', req.body);
    //         let responseData = {};
    //         const _id = req.params._id;
    //         if(req.body.duration <= 0){
    //             responseData.msg = "End time must be greater than Start time.";
    //             return responseHelper.error(res, responseData);
    //         }
    //         const updateInstructorSchedule = {
    //             schedule_title: req.body.schedule_title,
    //             instructor_id: req.body.instructor_id,
    //             discription: req.body.discription,
    //             start_date: req.body.start_date,
    //             end_date: req.body.end_date,
    //             start_time: convertToAmPmFormat(req.body.start_time),
    //             end_time: convertToAmPmFormat(req.body.end_time),
    //             duration: req.body.duration,
    //         };
    
    //         // Retrieve existing schedules for the same instructor
    //         const instructorQuery = { instructor_id: updateInstructorSchedule.instructor_id };
    //         const existingSchedules = await InstructorScheduleDbHandler.getscheduleDetailsByQuery(instructorQuery);
    
    //         // Check for overlap with each existing schedule
    //         let hasOverlap = false;
    //         for (const existingSchedule of existingSchedules) {
    //             // Check if the existing schedule being compared is the one being updated
    //             if (existingSchedule._id.toString() === _id) continue;
    
    //             const startdateOnlyString = new Date(existingSchedule.start_date).toISOString().split('T')[0];
    //             const enddateOnlyString = new Date(existingSchedule.end_date).toISOString().split('T')[0];
    
    //             const existingStartTime = convertToMinutesSinceMidnight(existingSchedule.start_time);
    //             const existingEndTime = convertToMinutesSinceMidnight(existingSchedule.end_time);
    
    //             const newStartTime = convertToMinutesSinceMidnight(updateInstructorSchedule.start_time);
    //             const newEndTime = convertToMinutesSinceMidnight(updateInstructorSchedule.end_time);
    
    //             if (
    //                 updateInstructorSchedule.start_date === startdateOnlyString &&
    //                 updateInstructorSchedule.end_date === enddateOnlyString &&
    //                 ((newStartTime >= existingStartTime && newStartTime < existingEndTime) ||
    //                 (existingStartTime >= newStartTime && existingStartTime < newEndTime))
    //             ) {
    //                 // If there's an overlap, set the flag and break the loop
    //                 hasOverlap = true;
    //                 break;
    //             }
    //         }
    
    //         // Check if there was any overlap detected
    //         if (hasOverlap) {
    //             responseData.msg = "This time slot is already booked for the instructor.";
    //             return responseHelper.error(res, responseData);
    //         }
    
    //         // Update the Instructor Schedule
    //         const updatedInstructorSchedule = await InstructorScheduleDbHandler.updatescheduleDetailsById(_id, updateInstructorSchedule);
    
    //         if (!updatedInstructorSchedule) {
    //             responseData.msg = "Instructor Schedule not found";
    //             return responseHelper.error(res, responseData);
    //         }
    
    //         log.info('InstructorSchedule updated in the database collection', updatedInstructorSchedule);
    //         responseData.msg = "Instructor Schedule updated successfully.";
    //         return responseHelper.success(res, responseData);
    
    //     } catch (error) {
    //         log.error('Failed to update InstructorSchedule with error:', error);
    //         responseData.msg = 'Failed to update Instructor Schedule.';
    //         return responseHelper.error(res, responseData);
    //     }
    // }

    update_admin_InstructorSchedule: async (req, res) => {
        try {
            log.info('Received request for update InstructorSchedule:', req.body);
            let responseData = {};
            const _id = req.params._id;
    
            if (req.body.duration <= 0) {
                responseData.msg = "End time must be greater than Start time.";
                return responseHelper.error(res, responseData);
            }
    
            if (!req.body.start_time || !req.body.end_time) {
                responseData.msg = "Start time and End time are required.";
                return responseHelper.error(res, responseData);
            }
    
            log.info('Start time:', req.body.start_time);
            log.info('End time:', req.body.end_time);
    
            const updateInstructorSchedule = {
                schedule_title: req.body.schedule_title,
                instructor_id: req.body.instructor_id,
                discription: req.body.discription,
                start_date: req.body.start_date,
                end_date: req.body.end_date,
                start_time: convertToAmPmFormat(req.body.start_time),
                end_time: convertToAmPmFormat(req.body.end_time),
                duration: req.body.duration,
            };
    
            const instructorQuery = { instructor_id: updateInstructorSchedule.instructor_id };
            const existingSchedules = await InstructorScheduleDbHandler.getscheduleDetailsByQuery(instructorQuery);
    
            let hasOverlap = false;
            for (const existingSchedule of existingSchedules) {
                if (existingSchedule._id.toString() === _id) continue;
    
                const startdateOnlyString = new Date(existingSchedule.start_date).toISOString().split('T')[0];
                const enddateOnlyString = new Date(existingSchedule.end_date).toISOString().split('T')[0];
    
                const existingStartTime = convertToMinutesSinceMidnight(existingSchedule.start_time);
                const existingEndTime = convertToMinutesSinceMidnight(existingSchedule.end_time);
    
                const newStartTime = convertToMinutesSinceMidnight(updateInstructorSchedule.start_time);
                const newEndTime = convertToMinutesSinceMidnight(updateInstructorSchedule.end_time);
    
                log.info(`Checking overlap with existing schedule: ${existingSchedule._id}`);
                log.info(`Existing schedule start: ${existingSchedule.start_time} (${existingStartTime} minutes)`);
                log.info(`Existing schedule end: ${existingSchedule.end_time} (${existingEndTime} minutes)`);
                log.info(`New schedule start: ${updateInstructorSchedule.start_time} (${newStartTime} minutes)`);
                log.info(`New schedule end: ${updateInstructorSchedule.end_time} (${newEndTime} minutes)`);
    
                if (
                    updateInstructorSchedule.start_date === startdateOnlyString &&
                    updateInstructorSchedule.end_date === enddateOnlyString &&
                    ((newStartTime >= existingStartTime && newStartTime < existingEndTime) ||
                    (existingStartTime >= newStartTime && existingStartTime < newEndTime))
                ) {
                    hasOverlap = true;
                    log.info('Overlap detected.');
                    break;
                }
            }
    
            if (hasOverlap) {
                responseData.msg = "This time slot is already booked for the instructor.";
                return responseHelper.error(res, responseData);
            }
    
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
    }
    
    
    
    ,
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
    }
};