'use strict';
const logger = require('../../../services/logger');
const log = new logger('instructorTrainingVideoController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const config = require('../../../config/environments');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const trainingvideoDbHandler = dbService.trainingvideo;
const multerService = require('../../../services/multer')


module.exports = {
addtrainingvideo : async(req,res) => {
    try {
        let responseData = {};
        // console.log(req.body,"req.body...............");
        // console.log(req.file,"req.file...............");
        const newImage = {
            title: req.body.title,
            video: req.file.location
        }


        const data = await trainingvideoDbHandler.createtrainingvideo(newImage)

        if (!data) {
            responseData.msg = "failed to create Training video."
            return responseHelper.error(res, responseData);
        }
        log.info('Training video created in the database collection', data);
        responseData.msg = "Training video created Successfully.";
        return responseHelper.success(res, responseData);

    } catch (error) {
        log.error('failed to create Training video  with error::', error);
        responseData.msg = 'failed to create Training video';
        return responseHelper.error(res, responseData);
    }
},


get_admin_alltrainingvideo: async (req, res) => {
    try {
        let responseData = {};
        const query = {}
        const trainingvideo = await trainingvideoDbHandler.gettrainingvideoDetailsByQuery(query)
        if (!trainingvideo) {
            responseData.msg = "No Such trainingvideo exists"
            return responseHelper.error(res, responseData);
        }
        responseData.msg = "Data Fetched Successfully .";
        responseData.data = trainingvideo;
        return responseHelper.success(res, responseData);
    } catch (error) {
        log.error('failed to fetch  trainingvideo data with error::', error);
        responseData.msg = 'failed to fetch trainingvideo data'
        return responseHelper.error(res, responseData);
    }
},

get_admin_single_trainingvideo: async (req, res) => {
    try {
        let responseData = {};
        const _id = req.params._id;
        console.log("id-------- id", _id)
        const trainingvideo = await trainingvideoDbHandler.gettrainingvideoDetailsById(_id);
        if (!trainingvideo) {
            responseData.msg = "No Such trainingvideo exists"
            return responseHelper.error(res, responseData);
        }
        responseData.msg = "Data Fetched Successfully .";
        responseData.data = trainingvideo;
        return responseHelper.success(res, responseData);
    } catch (error) {
        log.error('failed to fetch  trainingvideo data with error::', error);
        responseData.msg = 'failed to fetch trainingvideo data'
        return responseHelper.error(res, responseData);
    }
},

delete_admin_trainingvideo: async (req, res) => {
    try {
        let responseData = {};
        const _id = req.params._id;
        const trainingvideo = await trainingvideoDbHandler.deletetrainingvideoById(_id);
        if (!trainingvideo) {
            responseData.msg = "No Such trainingvideo exists"
            return responseHelper.error(res, responseData);
        }
        responseData.msg = "trainingvideo Deleted Successfully .";
        responseData.data = trainingvideo;
        return responseHelper.success(res, responseData);



    } catch (error) {
        log.error('failed to Deleted  trainingvideo data with error::', error);
        responseData.msg = 'failed to Delete trainingvideo data'
        return responseHelper.error(res, responseData);
    }
},

update_admin_trainingvideo: async (req, res) => {
    try {
        log.info('Recieved request for add trainingvideo:', req.body);
        let responseData = {};
        const _id = req.params._id
        const imageFiles = req.file;
       
        if (!imageFiles) {

            const updatetrainingvideo = {
                title: req.body.title
               
            }
            const data = await trainingvideoDbHandler.updatetrainingvideoDetailsById(_id, updatetrainingvideo);
            if (!data) {
                responseData.msg = "trainingvideo not Exist"
                return responseHelper.error(res, responseData);
            }
            log.info('trainingvideo updated in the database collection', data);
            responseData.msg = "trainingvideo updated Successfully.";
            return responseHelper.success(res, responseData);



        }else{
            const updatetrainingvideo = {
                title: req.body.title,
                video: req.file.location
            }
            const data = await trainingvideoDbHandler.updatetrainingvideoDetailsById (_id, updatetrainingvideo);
            if (!data) {
                responseData.msg = "trainingvideo not Exist"
                return responseHelper.error(res, responseData);
            }
            log.info('trainingvideo updated in the database collection', data);
            responseData.msg = "trainingvideo updated Successfully.";
            return responseHelper.success(res, responseData);

        }

    } catch (error) {
        log.error('failed to update trainingvideo with error::', error);
        responseData.msg = 'failed to update trainingvideo';
        return responseHelper.error(res, responseData);
    }
}





}