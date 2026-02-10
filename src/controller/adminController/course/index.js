
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminCourseController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const CourseDbHandler = dbService.Course;

module.exports = {
    get_all_admin_course: async (req, res) => {
        let responseData = {};
        try {
            let getcourseList = await CourseDbHandler.getcourseDetailsByQuery({}, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getcourseList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    add_admin_Course: async (req, res) => {
        try {
            let responseData = {};

            const courseTitle = req.body.course_title;
            // Check if course with the same title already exists
            const existingCourse = await CourseDbHandler.getCourseByTitle(courseTitle);
            if (existingCourse) {
                responseData.msg = "A course with this title already exists.";
                return responseHelper.error(res, responseData);
            }
    
            const newCourse = {
                course_title: req.body.course_title,
                course_pic: req.file.location,
                course_content: req.body.course_content,
                discription:req.body.discription
            }
          
            const createdCourse = await CourseDbHandler.createcourse(newCourse);
    
            if (!createdCourse) {
                responseData.msg = "Failed to create course.";
                return responseHelper.error(res, responseData);
            }
    
            log.info('Course created in the database collection', createdCourse);
            responseData.msg = "Course created successfully.";
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('Failed to create course with error:', error);
            responseData.msg = 'Failed to create course.';
            return responseHelper.error(res, responseData);
        }
    },
    
    
    
    get_admin_single_Course: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const Course = await CourseDbHandler.getcourseDetailsById(_id);
            if (!Course) {
                responseData.msg = "No Such Course exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = Course;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  Course data with error::', error);
            responseData.msg = 'failed to fetch Course data'
            return responseHelper.error(res, responseData);
        }
    },
    update_admin_Course: async (req, res) => {
        try {
            log.info('Received request for update Course:', req.body);
            let responseData = {};
            const _id = req.params._id;
    
            const imageFiles = req.file;
           
            if (!imageFiles) {

                const updateCourse = {
                    course_title: req.body.course_title,
                    discription:req.body.discription,
                    course_content: req.body.course_content
                };
                const updatedCourse = await CourseDbHandler.updatecourseDetailsById(_id, updateCourse);
                if (!updatedCourse) {
                    responseData.msg = "Course not Exist"
                    return responseHelper.error(res, responseData);
                }
                log.info('Course updated in the database collection', updatedCourse);
                responseData.msg = "Course updated Successfully.";
                return responseHelper.success(res, responseData);
    


            }else{


            const updateCourse = {
                course_title: req.body.course_title,
                course_pic: req.file.location,
                course_content: req.body.course_content,
                discription:req.body.discription
            };
    
         
    
            const updatedCourse = await CourseDbHandler.updatecourseDetailsById(_id, updateCourse);
    
            if (!updatedCourse) {
                responseData.msg = "Course not found";
                return responseHelper.error(res, responseData);
            }
    
            log.info('Course updated in the database collection', updatedCourse);
            responseData.msg = "Course updated successfully.";
            return responseHelper.success(res, responseData);
        }
    
        } catch (error) {
            log.error('Failed to update course with error:', error);
            responseData.msg = 'Failed to update course.';
            return responseHelper.error(res, responseData);
        }
    },
    
    delete_course_Account : async (req,res) =>{
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.user);
        let responseData = {};
        try {
            let userData = await CourseDbHandler.getcourseDetailsById(id);
            if(!userData) {
                responseData.msg = `account does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let accountDeleted = await CourseDbHandler.deletecourseById(id)
            if(!accountDeleted) {
                responseData.msg = `error while deleting the account.`;
                return responseHelper.error(res, responseData);
            }
    
            responseData.msg = `Course Deleted Sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    }
};