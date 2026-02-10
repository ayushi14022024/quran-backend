const Router = require('express').Router();
const multer = require('multer');
const storage = multer.diskStorage({
    destination: './public/profileImage', // Destination folder
    filename: (req, file, cb) => {
      
      cb(null, `${file.originalname}`);
    }
  });
  
  const upload = multer({ storage });
/**
 * All Controllers
 */
const userAuthController = require('../../controller').userAuth;
const userInfoController = require('../../controller').userInfo;
const helpInfoController = require('../../controller').helpInfo;
const instructorInfoController = require('../../controller').instructorInfo;
const adminScheduleController = require("../../controller").ScheduleInfo;
const adminCourseController = require("../../controller").courseInfo;
const adminInstructorController = require("../../controller").instructorInfobyAdmin;
/**
 * All Middlewares
 */
const userAuthenticated = require('../../services/middleware/userAuthenticate');
const verificationAuthenticated = require('../../services/middleware/verification');
const userValidationSchema = require('../../validation').authSchema;
const userInfoValidationSchema = require('../../validation').userInfoSchema;
const helpInfoValidationSchema = require('../../validation').HelpSchema;
const validationMiddleware = require('../../utils/validationMiddleware');
const multerService = require('../../services/multer');


module.exports = () => {

    /***************************
     * UPLOAD FILE ROUTES 
     ***************************/
   
    // Router.post('/user/upload',multerService.uploadFile(['file']).single('file'), (req, res) => {
    //     return res.send(req.file.location);
    // });
    


    /***************************
     * START UNAUTHORIZED ROUTES
     ***************************/
     /**
     * ProductDetails(product,brand,color and font) Route
     * */
    /*
     **Login and Signup Route
     */
    Router.post(
        '/user/login',
        validationMiddleware(userValidationSchema.login, 'body'),
        userAuthController.login
    );

    Router.post(
        '/user/signup',
        validationMiddleware(userValidationSchema.signup, 'body'),
        userAuthController.signup
    );
    Router.post(
        '/user/forgot/password',
        validationMiddleware(userValidationSchema.forgotPassword, 'body'),
        userAuthController.forgotPassword
    );
    Router.post(
        '/email/otp/verification', 
            validationMiddleware(userValidationSchema.verifyOTP, 'body'),
          
        userAuthController.verifyOTP
    );

    Router.post(
        '/user/reset/password', [
            validationMiddleware(userValidationSchema.resetPassword, 'body'),
        ],
        userAuthController.resetPassword
    );
    
    /**
     * Social Login
     */
    // Router.post(
    //     '/user/social/login',
    //     validationMiddleware(userValidationSchema.socialLogin, 'body'),
    //     userAuthController.socialLogin
    // );
    /**
     * Email verification Route
     */
 
    Router.post(
        '/reg/email/u/verification',
        validationMiddleware(userValidationSchema.resendEmailVerification, 'body'),
        userAuthController.resendEmailVerification
    );
    

   /**
     * Mobile verification Route
     * */
    Router.post(
        '/user/resend/otp/verification',
        userAuthController.resendOtp
    );

 /**
     * Help Route
     * */
 Router.get("/user/helpInfo", helpInfoController.helpInfo);  
 

    /****************************
     * END OF UNAUTHORIZED ROUTES
     ****************************/

    /**********************
     * AUTHORIZED ROUTES
     **********************/
    /**
     * Middlerware for Handling Request Authorization
     */
    // Router.post('/user/add-category',[multerService.uploadFile('file').single('category_logo')], userCategoryController.addCategory);
    
    
    
    Router.use('/', userAuthenticated);
  
    /**
     * Routes for handling user profile
     */
  
    Router.get('/user/getProfile', userInfoController.getProfile);

    Router.put(
        "/user/update-student",
        multerService.uploadFile(["profile_pic"]).fields([
          { name: 'profile_pic', maxCount: 1 },
        
        ]),
        userInfoController.updateStudentProfile
      );




    Router.put('/user/update_profile',  validationMiddleware(userInfoValidationSchema.updateProfile, 'body'), userInfoController.updateProfile);
    Router.put('/user/deleteAccount',  validationMiddleware(userInfoValidationSchema.user_deleteAccount, 'body'),userInfoController.deleteAccount);
    Router.put('/user/change_password', validationMiddleware(userInfoValidationSchema.changePassword, 'body'), userInfoController.changePassword);
    Router.post('/user/uploadProfileLogo',upload.any('avatar',1),  userInfoController.uploadProfilelogo)

    Router.post("/user/help", validationMiddleware(helpInfoValidationSchema.user_help, "body"), helpInfoController.Help);
    Router.get("/user/get-all-instructor", instructorInfoController.getAllinstructor);
    Router.get("/user/get-all-instructorschedule-byID/:_id", adminScheduleController.get_single_admin_InstructorScheduleBYId);














    // student dashboard
    Router.get("/user/get-instructor-profile/:_id", adminInstructorController.getSingleinstructor);
    Router.post("/user/searchinstructor", instructorInfoController.Searchinstructor);
    Router.get("/user/get-all-course", adminCourseController.get_all_admin_course);
    Router.post("/user/inviterequestbystudent",  userInfoController.addInviteRequest);
    Router.post("/user/get_All_inviteby_student_ID", userInfoController.get_All_inviteby_student_ID);
    Router.post("/user/get_All_inviteby_Only_student_ID_For_Sent_invites", userInfoController.get_All_inviteby_Only_student_ID_For_Sent_invites);
    Router.post("/user/get_All_inviteby_student_ID_live_classes", userInfoController.get_All_inviteby_student_ID_live_classes);
    Router.post("/user/get_All_inviteby_student_ID_acceptStatus_live_classes", userInfoController.get_All_inviteby_student_ID_acceptStatus_live_classes);
    
    Router.put("/user/cancelInviteRequest",  userInfoController.cancelInviteRequest);
    Router.put("/user/teacher_ratting_by_student",  userInfoController.teacher_ratting_by_student);
    Router.get("/user/getallrecordingvideo", instructorInfoController.get_allrecordingvideo);
    Router.post("/user/get_single_recordingvideo", instructorInfoController.get_single_recordingvideo);
    Router.post("/user/paymentwithsubscription", userInfoController.paymentwithsubscription);
    Router.get("/user/get_all_payment", userInfoController.get_all_payment_byId);
    Router.get("/user/get_single_payment_for_upgradeplan/:_id", userInfoController.get_single_payment_for_upgradeplan);
    Router.get("/user/getallwatchrecordingvideobystudentId", userInfoController.getallwatchrecordingvideobystudentId);
    Router.post("/user/postwatchrecprdingvideo", userInfoController.postwatchrecprdingvideo);
    /**************************
     * END OF AUTHORIZED ROUTES
     * 
     * 
     **************************/
    return Router;
};