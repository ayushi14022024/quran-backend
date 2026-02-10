const Router = require("express").Router();
/**
 * Controllers
 */
const adminAuthController = require("../../controller").adminAuth;
const adminUserController = require("../../controller").userInfobyAdmin;
const adminInstructorController = require("../../controller").instructorInfobyAdmin;
const adminContentController = require("../../controller").AdminContentInfo;
const adminContactController = require("../../controller").contactInfo;
const adminFaqController = require("../../controller").FaqInfo;
const adminCourseController = require("../../controller").courseInfo;
const adminHelpdetailController = require("../../controller").HelpdetailInfo;
const adminBannerController = require("../../controller").bannerInfo;
const adminBlogController = require("../../controller").BlogInfo;
const adminScheduleController = require("../../controller").ScheduleInfo;
const adminCommonController = require("../../controller").CommonInfo; 
const adminTrainingvideoController = require("../../controller").TrainingvideiInfo; 
const instructorInfoController = require('../../controller').instructorInfo;
/**
 * multer
 */
const multerService = require('../../services/multer');
const fs = require('fs');
const path = require('path');
/**
 * Middlewares
 */
const adminAuthenticated = require("../../services/middleware/adminAuthenticate");
const adminValidationSchema = require("../../validation").adminSchema;

const adminAuthValidationSchema = require("../../validation").adminInfoSchema;
const userValidationbyAdminSchema = require("../../validation").userInfoSchema;
const instructorValidationbyAdminSchema = require("../../validation").instructorInfoSchema
const instructorscheduleValidationbyAdminSchema = require("../../validation").instructorScheduleSchema
const contactValidationbyAdminSchema = require("../../validation").ContactSchema;
const courseValidationbyAdminSchema = require("../../validation").CourseSchema;
const validationMiddleware = require("../../utils/validationMiddleware");

module.exports = () => {
    /**
     * Login Route
     */
    Router.post("/login", validationMiddleware(adminValidationSchema.login, "body"), adminAuthController.login);
    Router.post('/admin/forgot/password', validationMiddleware(adminAuthValidationSchema.forgotPassword, 'body'), adminAuthController.forgotPassword);
    Router.post('/admin/reset/password', [validationMiddleware(adminAuthValidationSchema.resetPassword, 'body'),], adminAuthController.resetPassword);
    Router.post('/admin/verifyotp', adminAuthController.verifyOTP);
/**
     * User Route
     */
    Router.get("/admin/get-all-user", adminUserController.getAlluser);
    Router.get("/admin/get-user-profile/:_id", adminUserController.getSingleUser);
    // Router.post("/admin/add-user", validationMiddleware(userValidationbyAdminSchema.addProfilebyAdmin, "body"), adminUserController.addUserProfile);
    Router.put("/admin/update-user/:_id",
      multerService.uploadFile(["profile_pic"]).fields([
        { name: 'profile_pic', maxCount: 1 }
      ]),
    adminUserController.updateUserProfile);
    Router.get("/admin/get-all-deleted-user", adminUserController.getAllDeletedUser);
    Router.put("/admin/delete-user/:_id", adminUserController.deleteUserAccount);
    Router.put("/admin/restore-user/:_id", adminUserController.restoreUserAccount);

/**
     * Instructor Route
     */

Router.get("/admin/get-all-instructor", adminInstructorController.getAllinstructor);
Router.get("/admin/get-all-active-undelete-instructor", adminInstructorController.getAllActiveUndeleteinstructor);
Router.get("/admin/get-instructor-profile/:_id", adminInstructorController.getSingleinstructor);
Router.post("/admin/searchinstructor", instructorInfoController.Searchinstructor);
// Router.post("/admin/add-user", validationMiddleware(userValidationbyAdminSchema.addProfilebyAdmin, "body"), adminUserController.addUserProfile);
// Router.put(
//   "/admin/update-instructor/:_id",
//   multerService.uploadFile(["upload_pic", "upload_video", "upload_recitation", "ijazah_document"]).fields([
//       { name: 'upload_pic', maxCount: 1 },
//       { name: 'upload_video', maxCount: 1 },
//       { name: 'ijazah_document', maxCount: 10 },
//       { name: 'upload_recitation', maxCount: 1 }
//   ]),
//   adminInstructorController.updateInstructorProfile
// );
Router.put(
  "/admin/update-instructor/:_id",
  multerService.uploadFile(["upload_pic", "upload_video", "ijazah_document","upload_recitation"]).fields([
    { name: 'upload_pic', maxCount: 1 },
    { name: 'upload_video', maxCount: 1 },
    { name: 'ijazah_document', maxCount: 10 },
    { name: 'upload_recitation', maxCount: 1 }
  ]),
  adminInstructorController.updateInstructorProfile
);
Router.get("/admin/get-all-deleted-instructor", adminInstructorController.getAllDeletedinstructor);
Router.put("/admin/delete-instructor/:_id", adminInstructorController.deleteinstructorAccount);
Router.put("/admin/restore-instructor/:_id", adminInstructorController.restoreinstructorAccount);
          /**
   


            /**
     * schedule Route by instructor
     */
            Router.get("/admin/get-all-instructorschedule", adminScheduleController.get_all_admin_InstructorSchedule);
            Router.post("/admin/add/instructorschedule", validationMiddleware(instructorscheduleValidationbyAdminSchema.add_instructorschedule, "body"), adminScheduleController.add_admin_InstructorSchedule);
            Router.get("/admin/getsingleinstructorschedule/:_id", adminScheduleController.get_admin_single_InstructorSchedule);
            Router.put('/admin/update/instructorschedule/:_id', validationMiddleware(instructorscheduleValidationbyAdminSchema.update_instructorschedule, "body"), adminScheduleController.update_admin_InstructorSchedule);
            Router.delete("/admin/delete/instructorschedule/:_id", adminScheduleController.delete_InstructorSchedule_Account);   
            Router.get("/admin/get-all-instructorschedule-byID/:_id", adminScheduleController.get_all_admin_InstructorScheduleById);
   
        /**
          * Banner Route  `````` */
  Router.get("/admin/get-all-banner", adminBannerController.getallbanner);
  Router.get("/admin/get-banner/:_id", adminBannerController.getBanner);
  // Router.post("/admin/add/banner", multerService.uploadFile(["banner"]).single('banner'), adminBannerController.add_admin_banner);
  Router.put('/admin/update/banner/:_id', multerService.uploadFile(["banner"]).single('banner'), adminBannerController.update_admin_banner);

           /**
     * Content Route
     */
           Router.post("/admin/add/content",
            multerService.uploadFile(["about_video"]).fields([
            { name: 'about_video', maxCount: 1 },
           ]),
            adminContentController.add_admin_Content);
           Router.get("/admin/getallcontent", adminContentController.get_admin_allContent);
           Router.get("/admin/getsinglecontent/:_id", adminContentController.get_admin_single_Content);
           Router.delete("/admin/deletecontent/:_id", adminContentController.delete_admin_Content);
           Router.put('/admin/update/content/:_id',
            multerService.uploadFile(["about_video"]).fields([
              { name: 'about_video', maxCount: 1 },
             ]), adminContentController.update_admin_Content);
           
           /**
     * Blog Route
     */
  Router.post("/admin/add/blog", multerService.uploadFile(["blog_pic", "author_pic"]).fields([
              { name: 'blog_pic', maxCount: 1 },
              { name: 'author_pic', maxCount: 1 },
          ]), adminBlogController.add_admin_Blog);
  Router.get("/admin/getallblog", adminBlogController.get_all_admin_Blog);
  Router.get("/admin/getsingleblog/:_id", adminBlogController.get_admin_single_Blog);
          //  Router.get("/admin/getLikeCoutblog/:_id", adminBlogController.get_admin_like_count_Blog);
  Router.delete("/admin/deleteblog/:_id", adminBlogController.delete_Blog_Account);
  Router.put('/admin/update/blog/:_id',   multerService.uploadFile(["blog_pic", "author_pic"]).fields([
            { name: 'blog_pic', maxCount: 1 },
            { name: 'author_pic', maxCount: 1 },
           ]),  adminBlogController.update_admin_Blog);
           

 /* 
    training video route
    */

    Router.post("/admin/add/trainingvideo", multerService.uploadFile(["video"]).single('video'), adminTrainingvideoController.admin_addtrainingvideo);
    Router.get("/admin/getalltrainingvideo", adminTrainingvideoController.admin_get_admin_alltrainingvideo);
    Router.get("/admin/getsingletrainingvideo/:_id", adminTrainingvideoController.admin_get_admin_single_trainingvideo);
    Router.delete("/admin/deletetrainingvideo/:_id", adminTrainingvideoController.admin_delete_admin_trainingvideo);
    Router.put('/admin/update/trainingvideo/:_id', multerService.uploadFile(["video"]).single('video'), adminTrainingvideoController.admin_update_admin_trainingvideo);
  

             /**
     * Contact Route
     */
      Router.get("/admin/get-all-contact", adminContactController.get_all_admin_contact);
      Router.post("/admin/add/contact", validationMiddleware(contactValidationbyAdminSchema.add_contact, "body"), adminContactController.add_admin_Contact);
      Router.get("/admin/getsinglecontact/:_id", adminContactController.get_admin_single_Contact);
      Router.put('/admin/update/contact/:_id', validationMiddleware(contactValidationbyAdminSchema.update_contact, "body"), adminContactController.update_admin_Contact);
      Router.delete("/admin/delete/contact/:_id", adminContactController.delete_contact_Account);      
           

          /**
     * Faq Route
     */
          Router.get("/admin/get-all-faq", adminFaqController.get_admin_allfaq);
          Router.post("/admin/update/faq",  adminFaqController.update_admin_faq);
          // Router.get("/admin/getsinglefaq/:_id", adminFaqController.get_admin_single_faq);
          // Router.put('/admin/update/faq/:_id', adminFaqController.update_admin_faq);
          // Router.delete("/admin/delete/faq/:_id", adminFaqController.delete_admin_faq); 


      /**
     * Courses Route
     */
      Router.get("/admin/get-all-course", adminCourseController.get_all_admin_course);
      Router.post("/admin/add/course",multerService.uploadFile(["course_pic"]).single('course_pic'), adminCourseController.add_admin_Course);
      Router.get("/admin/getsinglecourse/:_id", adminCourseController.get_admin_single_Course);
      Router.put('/admin/update/course/:_id', multerService.uploadFile(["course_pic"]).single('course_pic'), adminCourseController.update_admin_Course);
      Router.delete("/admin/delete/course/:_id", adminCourseController.delete_course_Account);  
  
 
       /**
     * Help Route
     */  
       Router.get("/admin/getallHelpetailDashboard", adminHelpdetailController.get_admin_all_Help_dashboard);
       Router.get("/admin/getallHelpetail", adminHelpdetailController.get_admin_all_Help);
       Router.get("/admin/getsinglehelpdetail/:_id", adminHelpdetailController.get_admin_single_Help);
       Router.delete("/admin/deletehelpdetail/:_id", adminHelpdetailController.delete_admin_Help);
     
      /**
     * common Route
     */  
      Router.post("/admin/getpurchaseprice", adminCommonController.get_purchase_price);
      Router.post("/admin/gettotaltaughtstudentbyteacherId", adminCommonController.totaltaughtstudentbyteacherId);
      

  // payment Route
      Router.get("/admin/getallpayment", adminCommonController.get_admin_all_payment);
      Router.get("/admin/getsinglepaymentdetail/:_id", adminCommonController.get_admin_single_payment);


       /**
     * Middlerware for Handling Request Authorization
     */
    Router.use("/", adminAuthenticated);
    // Router.get("/get-all-admin", adminAuthController.getAlladmin);
    Router.get("/get-admin", adminAuthController.getSingleAdmin);
    Router.put("/update-admin", validationMiddleware(adminValidationSchema.update_admin, "body"), adminAuthController.updateAdmin);
    Router.put("/changepassword-admin", validationMiddleware(adminValidationSchema.changepassword_admin, "body"), adminAuthController.changepasswordAdmin);
    Router.post("/user_inactive_byAdmin/:_id",validationMiddleware(adminValidationSchema.admin_deleteUserAccount, "body"),  adminAuthController.delete);
    Router.post("/instructor_inactive_byAdmin/:_id",validationMiddleware(adminValidationSchema.admin_deleteInstructorAccount, "body"),  adminAuthController.Instructordelete);

                                                                                                                         

    /**************************
     * END OF AUTHORIZED ROUTES
     **************************/





    return Router;
};





 