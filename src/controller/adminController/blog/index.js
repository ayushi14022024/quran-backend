
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminBlogController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const BlogDbHandler = dbService.blog;

module.exports = {
    get_all_admin_Blog: async (req, res) => {
        let responseData = {};
        try {
            let getBlogList = await BlogDbHandler.getblogDetailsByQuery({}, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getBlogList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    add_admin_Blog: async (req, res) => {
        try {
            console.log(req.body);
            console.log(req.files);
            // console.log(req.file.location);
            let responseData = {};
            
            
    
            const newBlog = {
                blog_title: req.body.blog_title,
                blog_link: req.body.blog_link,
                content: req.body.content,
                // blog_pic: req.file.location,
                written_by: req.body.written_by,
                city: req.body.city,
                author_designation: req.body.author_designation,
                author_discription:req.body.author_discription
            };
    
            if (req.body.author_media_link) {
                try {
                  newBlog.author_media_link = JSON.parse(req.body.author_media_link);
                } catch (error) {
                  console.error('Invalid author_media_link format:', error);
                  responseData.msg = 'Invalid author_media_link format.';
                  return responseHelper.error(res, responseData);
                }
              }
              if (req.files && req.files.blog_pic) {
                newBlog.blog_pic = req.files.blog_pic[0].location;
            }
            if (req.files && req.files.author_pic) {
                newBlog.author_pic = req.files.author_pic[0].location;
            }
            const createdBlog = await BlogDbHandler.createblog(newBlog);
    
            if (!createdBlog) {
                responseData.msg = "Failed to create Blog.";
                return responseHelper.error(res, responseData);
            }
    
            log.info('Blog created in the database collection', createdBlog);
            responseData.msg = "Blog created successfully.";
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('Failed to create Blog with error:', error);
            responseData.msg = 'Failed to create Blog.';
            return responseHelper.error(res, responseData);
        }
    },
    get_admin_like_count_Blog: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const Blog = await BlogDbHandler.getblogDetailsById(_id);
            if (!Blog) {
                responseData.msg = "No Such Blog exists"
                return responseHelper.error(res, responseData);
            }

            const updateBlog = {
                like_count: Blog.like_count+1,
                
      
            };
        
            const updatedBlog = await BlogDbHandler.updateblogDetailsById(_id, updateBlog);
    
            if (!updatedBlog) {
                responseData.msg = "Blog not found";
                return responseHelper.error(res, responseData);
            }
            const AgainBlog = await BlogDbHandler.getblogDetailsById(_id);
            if (!AgainBlog) {
                responseData.msg = "No Such Blog exists"
                return responseHelper.error(res, responseData);
            }

            responseData.msg = "Data Fetched Successfully.";
            responseData.data = AgainBlog;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  Blog data with error::', error);
            responseData.msg = 'failed to fetch Blog data'
            return responseHelper.error(res, responseData);
        }
    },
    
    
    get_admin_single_Blog: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const Blog = await BlogDbHandler.getblogDetailsById(_id);
            if (!Blog) {
                responseData.msg = "No Such Blog exists"
                return responseHelper.error(res, responseData);
            }

            const updateBlog = {
                view_count: Blog.view_count+1,
                
      
            };
        
            const updatedBlog = await BlogDbHandler.updateblogDetailsById(_id, updateBlog);
    
            if (!updatedBlog) {
                responseData.msg = "Blog not found";
                return responseHelper.error(res, responseData);
            }
            const AgainBlog = await BlogDbHandler.getblogDetailsById(_id);
            if (!AgainBlog) {
                responseData.msg = "No Such Blog exists"
                return responseHelper.error(res, responseData);
            }

            responseData.msg = "Data Fetched Successfully.";
            responseData.data = AgainBlog;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  Blog data with error::', error);
            responseData.msg = 'failed to fetch Blog data'
            return responseHelper.error(res, responseData);
        }
    },
    update_admin_Blog: async (req, res) => {
        try {
            log.info('Received request for update Blog:', req.body);
            let responseData = {};
            const _id = req.params._id;
    
        const imageFiles = req.files;
           
            if (!imageFiles) {

        
            const updateBlog = {
                blog_title: req.body.blog_title,
                blog_link: req.body.blog_link,
                content: req.body.content,
                written_by: req.body.written_by,
                city: req.body.city,
                author_designation: req.body.author_designation,
                author_discription:req.body.author_discription
            };
    
            // if (reqObj.view_count) updateBlog.view_count = reqObj.view_count;
    
            if (req.body.author_media_link) {
                try {
                    updateBlog.author_media_link = JSON.parse(req.body.author_media_link);
                } catch (error) {
                  console.error('Invalid author_media_link format:', error);
                  responseData.msg = 'Invalid author_media_link format.';
                  return responseHelper.error(res, responseData);
                }
              }
            const updatedBlog = await BlogDbHandler.updateblogDetailsById(_id, updateBlog);
    
            if (!updatedBlog) {
                responseData.msg = "Blog not found";
                return responseHelper.error(res, responseData);
            }
    
                log.info('Blog updated in the database collection', updatedBlog);
                responseData.msg = "Blog updated successfully.";
                return responseHelper.success(res, responseData);
    


            }else{

                 const updateBlog = {
                    blog_title: req.body.blog_title,
                    blog_link: req.body.blog_link,
                    content: req.body.content,
                    written_by: req.body.written_by,
                    city: req.body.city,
                    // blog_pic: req.file.location,
                    author_designation: req.body.author_designation,
                    author_discription:req.body.author_discription
                };
        
                if (req.files && req.files.blog_pic) {
                    updateBlog.blog_pic = req.files.blog_pic[0].location;
                }
                if (req.files && req.files.author_pic) {
                    updateBlog.author_pic = req.files.author_pic[0].location;
                }
        
                if (req.body.author_media_link) {
                    try {
                        updateBlog.author_media_link = JSON.parse(req.body.author_media_link);
                    } catch (error) {
                      console.error('Invalid author_media_link format:', error);
                      responseData.msg = 'Invalid author_media_link format.';
                      return responseHelper.error(res, responseData);
                    }
                  }


                  console.log(updateBlog,"updateBlog.............");
                const updatedBlog = await BlogDbHandler.updateblogDetailsById(_id, updateBlog);
        
                if (!updatedBlog) {
                    responseData.msg = "Blog not found";
                    return responseHelper.error(res, responseData);
                }
    
                log.info('Blog updated in the database collection', updatedBlog);
                responseData.msg = "Blog updated successfully.";
                return responseHelper.success(res, responseData);
        }




        } catch (error) {
            log.error('Failed to update Blog with error:', error);
            responseData.msg = 'Failed to update Blog.';
            return responseHelper.error(res, responseData);
        }
    },
    
    delete_Blog_Account : async (req,res) =>{
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.user);
        let responseData = {};
        try {
            let userData = await BlogDbHandler.getblogDetailsById(id);
            if(!userData) {
                responseData.msg = `account does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let accountDeleted = await BlogDbHandler.deleteblogById(id)
            if(!accountDeleted) {
                responseData.msg = `error while deleting the account.`;
                return responseHelper.error(res, responseData);
            }
    
            responseData.msg = `Blog Deleted Sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    }
};