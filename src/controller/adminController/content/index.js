
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminContentController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const ContentDbHandler = dbService.Content;

module.exports = {

    add_admin_Content: async (req, res) => {
        try {
            let responseData = {};
            let title=req.body.title
            const newImage = {
                title: title,
                description: req.body.description
            }
            if (req.body.content) newImage.content = req.body.content;
            if (req.files && req.files.about_video) {
                newImage.about_video = req.files.about_video[0].location;
            };
            if (req.body.lable) newImage.lable = req.body.lable;
            const query = {
                title
            }
            const getdata = await ContentDbHandler.getContentDetailsByQuery(query)
            console.log(getdata);
            if (getdata.length===0) {
                const data = await ContentDbHandler.createContent(newImage)
                if (!data) {
                    responseData.msg = "Some error"
                    return responseHelper.error(res, responseData);
                    
                }
            log.info('Content created in the database collection', data);
            responseData.msg = "Content created Successfully.";
            return responseHelper.success(res, responseData);
            }
           
            responseData.msg = "Content already exist."
            return responseHelper.error(res, responseData);

          

        } catch (error) {
            log.error('failed to create Content with error::', error);
            responseData.msg = 'failed to create Content';
            return responseHelper.error(res, responseData);
        }
    },

    get_admin_allContent: async (req, res) => {
        try {
            let responseData = {};
            const query = {}
            const content = await ContentDbHandler.getContentDetailsByQuery(query)
            if (!content) {
                responseData.msg = "No Such content exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = content;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  content data with error::', error);
            responseData.msg = 'failed to fetch content data'
            return responseHelper.error(res, responseData);
        }
    },

    get_admin_single_Content: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const Content = await ContentDbHandler.getContentDetailsById(_id);
            if (!Content) {
                responseData.msg = "No Such Content exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = Content;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  Content data with error::', error);
            responseData.msg = 'failed to fetch Content data'
            return responseHelper.error(res, responseData);
        }
    },

    delete_admin_Content: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const Content = await ContentDbHandler.deleteContentById(_id);
            if (!Content) {
                responseData.msg = "No Such Content exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Deleted Successfully.";
            responseData.data = Content;
            return responseHelper.success(res, responseData);



        } catch (error) {
            log.error('failed to Deleted  Content data with error::', error);
            responseData.msg = 'failed to Delete Content data'
            return responseHelper.error(res, responseData);
        }
    },

    update_admin_Content: async (req, res) => {
        try {
            log.info('Recieved request for add Content:', req.body);
            let responseData = {};
            const _id = req.params._id;
            if(req.body.title=="About Us" && req.body.content==""||null){

                responseData.msg = 'Content is required.';
                return responseHelper.error(res, responseData);
            }
            if(req.body.title=="About Us" && req.body.lable==""||null){

                responseData.msg = 'Lable is required.';
                return responseHelper.error(res, responseData);
            }
            if(req.body.title=="About Us" && req.files.about_video==""||null){

                responseData.msg = 'Video is required.';
                return responseHelper.error(res, responseData);
            }
            const updateContent = {
                // title: req.body.title,
                description: req.body.description
            }

            if (req.body.content) updateContent.content = req.body.content;
            if (req.body.lable) updateContent.lable = req.body.lable;
            if (req.files && req.files.about_video) {
                updateContent.about_video = req.files.about_video[0].location;
            }
            const data = await ContentDbHandler.updateContentDetailsById(_id, updateContent);
            if (!data) {
                responseData.msg = "Content not Exist"
                return responseHelper.error(res, responseData);
            }
            log.info('Content updated in the database collection', data);
            responseData.msg = "Content updated Successfully.";
            return responseHelper.success(res, responseData);


        }catch (error) {
            log.error('failed to update Content with error::', error);
            responseData.msg = 'failed to update Content';
            return responseHelper.error(res, responseData);
        }
    }
};