/***************************
 * ROUTE CONTROLLER METHODS
 ***************************/
/**
 * All User Controller
 */
const userAuthController = require('./userController/auth');
const userInfoController = require('./userController/users');
const helpInfoController = require('./userController/help');


/**
 * All Instructor Controller
 */
const instructorAuthController = require('./instructorController/auth');
const instructorInfoController = require('./instructorController/instructor');
const instructorScheduleController = require('./instructorController/schedule');
const instructorTrainingVideoController = require('./instructorController/trainingvideo');


/**
 * All Admin Controller
 */
const adminAuthController = require('./adminController/auth');
const adminUserController = require('./adminController/user');
const admininstructorController = require('./adminController/instructor');
const adminContentController = require('./adminController/content');
const adminContactController = require('./adminController/contact');
const adminFaqController = require('./adminController/faq');
const adminCourseController = require('./adminController/course');
const adminBlogController = require('./adminController/blog');
const adminhelpdetailController = require('./adminController/help');
const adminCommondetailController = require('./adminController/common');
const adminBannerController = require('./adminController/banner');
const adminScheduleController = require('./adminController/schedule');
const adminTrainingvideoController = require('./adminController/trainingvideo');
module.exports = {
    /**
     * All Admin Contollers
     */
    adminAuth: adminAuthController,
    userInfobyAdmin:adminUserController,
    instructorInfobyAdmin:admininstructorController,
    AdminContentInfo:adminContentController,
    FaqInfo:adminFaqController,
    contactInfo:adminContactController,
    courseInfo:adminCourseController,
    HelpdetailInfo:adminhelpdetailController,
    bannerInfo:adminBannerController,
    ScheduleInfo:adminScheduleController,
    BlogInfo:adminBlogController,
    CommonInfo:adminCommondetailController,
    TrainingvideiInfo:adminTrainingvideoController,
    /**
     * All User Controllers
     */
    userAuth: userAuthController,
    userInfo: userInfoController,
    helpInfo: helpInfoController,
  
 /**
     * All Instructor Controllers
     */
 instructorAuth: instructorAuthController,
 instructorInfo: instructorInfoController,
 instructorSchedule:instructorScheduleController,
 instructorTrainingVideo:instructorTrainingVideoController
};
