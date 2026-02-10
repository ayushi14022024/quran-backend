
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminFaqController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const FaqDbHandler = dbService.Faq;

module.exports = {

    add_admin_faq: async (req, res) => {
        try {
            let responseData = {};
            
            const newImage = {
                faq: req.body.faq
            }
        
        
     
                const data = await FaqDbHandler.createfaq(newImage)
                if (!data) {
                    responseData.msg = "Some error"
                    return responseHelper.error(res, responseData);
                    
                }
            log.info('faq created in the database collection', data);
            responseData.msg = "FAQ created Successfully.";
            return responseHelper.success(res, responseData);
          
           
  

          

        } catch (error) {
            log.error('failed to create faq with error::', error);
            responseData.msg = 'failed to create FAQ';
            return responseHelper.error(res, responseData);
        }
    },

    get_admin_allfaq: async (req, res) => {
        try {
            let responseData = {};
            const query = {}
            const faq = await FaqDbHandler.getfaqDetailsByQuery(query)
            if (!faq) {
                responseData.msg = "No Such FAQ exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = faq;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  faq data with error::', error);
            responseData.msg = 'failed to fetch faq data'
            return responseHelper.error(res, responseData);
        }
    },

    get_admin_single_faq: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const faq = await FaqDbHandler.getfaqDetailsById(_id);
            if (!faq) {
                responseData.msg = "No Such faq exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = faq;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  faq data with error::', error);
            responseData.msg = 'failed to fetch faq data'
            return responseHelper.error(res, responseData);
        }
    },

    delete_admin_faq: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const faq = await FaqDbHandler.deletefaqById(_id);
            if (!faq) {
                responseData.msg = "No Such faq exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Deleted Successfully.";
            responseData.data = faq;
            return responseHelper.success(res, responseData);



        } catch (error) {
            log.error('failed to Deleted  faq data with error::', error);
            responseData.msg = 'failed to Delete faq data'
            return responseHelper.error(res, responseData);
        }
    },

    update_admin_faq: async (req, res) => {
        console.log(req.body, "body.............");
    
        try {
            let responseData = {};
            const id = req.body._id;
            console.log(id, "id...............");
            if ((id.length==0 && req.body.faqs.length==0) ||(id.length!==0 && req.body.faqs.length==0)) {
                responseData.msg = "Atleast One FAQ required.......";
                return responseHelper.error(res, responseData);
            }


          const newFaq = {
             
                faq: req.body.faqs
            };
            console.log(newFaq, "newFaq...............");
    
            const faqQuery = { _id: id };
            const existingFaqs = await FaqDbHandler.getfaqDetailsByQuery(faqQuery);
      console.log(existingFaqs,"existingFaqs.............");
      
            if (existingFaqs.length == 0) {
                const createdFaq = await FaqDbHandler.createfaq(newFaq);
    
                if (!createdFaq) {
                    responseData.msg = "Failed to create FAQ.";
                    return responseHelper.error(res, responseData);
                }
    
                log.info('InstructorSchedule created in the database collection', createdFaq);
                responseData.msg = " created FAQ successfully.";
                return responseHelper.success(res, responseData);
            } else {
                const updatedFaq = await FaqDbHandler.updatefaqByQuery(faqQuery, newFaq);
    
                if (!updatedFaq) {
                    responseData.msg = "Admin FAQ not found";
                    return responseHelper.error(res, responseData);
                }
    
                log.info('InstructorSchedule updated in the database collection', updatedFaq);
                responseData.msg = " FAQ created successfully.";
                return responseHelper.success(res, responseData);
            }
        } catch (error) {
            log.error('Failed to create InstructorSchedule with error:', error);
            responseData.msg = 'Failed to create Faq.';
            return responseHelper.error(res, responseData);
        }
    }
};