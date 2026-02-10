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
const instructorAuthController = require('../../controller').instructorAuth;
const instructorInfoController = require('../../controller').instructorInfo;
const instructorTrainingvideoController = require('../../controller').instructorTrainingVideo;
const instructorScheduleController = require('../../controller').instructorSchedule;
const adminUserController = require("../../controller").userInfobyAdmin;
const adminCourseController = require("../../controller").courseInfo;
const adminInstructorController = require("../../controller").instructorInfobyAdmin;
const userInfoController = require('../../controller').userInfo;
/**
 * All Middlewares
 */
const instructorAuthenticated = require('../../services/middleware/instructorAuthenticate');
const verificationAuthenticated = require('../../services/middleware/verification');
const instructorValidationSchema = require('../../validation').instructorAuthSchema;
const instructorscheduleValidationbyAdminSchema = require("../../validation").instructorScheduleSchema
const instructorInfoValidationSchema = require('../../validation').instructorInfoSchema;
const validationMiddleware = require('../../utils/validationMiddleware');
const multerService = require('../../services/multer');


module.exports = () => {

    /***************************
     * UPLOAD FILE ROUTES 
     ***************************/
   
    // Router.post('/instructor/upload',multerService.uploadFile(['file']).single('file'), (req, res) => {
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
        '/instructor/login',
        validationMiddleware(instructorValidationSchema.login, 'body'),
        instructorAuthController.login
    );

    Router.post(
        '/instructor/signup',
        validationMiddleware(instructorValidationSchema.signup, 'body'),
        instructorAuthController.signup
    );
    Router.post(
        '/instructor/forgot/password',
        validationMiddleware(instructorValidationSchema.forgotPassword, 'body'),
        instructorAuthController.forgotPassword
    );
    Router.post(
        '/email/otp/verification', 
            validationMiddleware(instructorValidationSchema.verifyOTP, 'body'),
          
        instructorAuthController.verifyOTP
    );

    Router.post(
        '/instructor/reset/password', [
            validationMiddleware(instructorValidationSchema.resetPassword, 'body'),
        ],
        instructorAuthController.resetPassword
    );
    
    /**
     * Social Login
     */
    // Router.post(
    //     '/instructor/social/login',
    //     validationMiddleware(instructorValidationSchema.socialLogin, 'body'),
    //     instructorAuthController.socialLogin
    // );
    /**
     * Email verification Route
     */
 
    Router.post(
        '/reg/email/u/verification',
        validationMiddleware(instructorValidationSchema.resendEmailVerification, 'body'),
        instructorAuthController.resendEmailVerification
    );
    

   /**
     * Mobile verification Route
     * */
    Router.post(
        '/instructor/resend/otp/verification',
        instructorAuthController.resendOtp
    );
    Router.get("/instructor/get-all-instructor", instructorInfoController.getAllinstructor);
    Router.get("/instructor/get-all-instructor-total-session", instructorInfoController.getAllinstructorWithTotalSession);
   
   
    
    
    
    
    Router.use('/', instructorAuthenticated);
  
    /**
     * Routes for handling instructor profile
     */
 
    Router.get('/instructor/getProfile', instructorInfoController.getProfile);
    Router.put(
        "/instructor/update-instructor",
        multerService.uploadFile(["upload_pic", "upload_video", "ijazah_document","upload_recitation"]).fields([
          { name: 'upload_pic', maxCount: 1 },
          { name: 'upload_video', maxCount: 1 },
          { name: 'ijazah_document', maxCount: 10 },
          { name: 'upload_recitation', maxCount: 1 }
        ]),
        instructorInfoController.updateInstructorProfile
      );


      Router.put(
        "/instructor/myaccount-instructor",
        multerService.uploadFile(["upload_pic", "upload_video", "ijazah_document","upload_recitation"]).fields([
          { name: 'upload_pic', maxCount: 1 },
          { name: 'upload_video', maxCount: 1 },
          { name: 'ijazah_document', maxCount: 10 },
          { name: 'upload_recitation', maxCount: 1 }
        ]),
        instructorInfoController.updateInstructorMyAccountProfile
      );  
    Router.put('/instructor/update_profile',  validationMiddleware(instructorInfoValidationSchema.updateProfile, 'body'), instructorInfoController.updateProfile);
    Router.put('/instructor/deleteAccount',  validationMiddleware(instructorInfoValidationSchema.instructor_deleteAccount, 'body'),instructorInfoController.deleteAccount);
    Router.put('/instructor/change_password', validationMiddleware(instructorInfoValidationSchema.changePassword, 'body'), instructorInfoController.changePassword);
    Router.post('/instructor/uploadProfileLogo',upload.any('avatar',1),  instructorInfoController.uploadProfilelogo)

 /* 
    student route
    */
    Router.get("/instructor/get-all-user", adminUserController.getAlluser);

    /* 
    teacher dashboard route
    */
 
    Router.get("/instructor/get-all-course", adminCourseController.get_all_admin_course);
    Router.post("/instructor/update/instructorschedule",instructorScheduleController.update_instructor_InstructorSchedule);
    Router.get("/instructor/get-all-instructorschedule", instructorScheduleController.get_single_instructor_InstructorScheduleBYId);     //send only one week of data from today date 
    Router.post("/instructor/searchstudent", instructorInfoController.Searchstudent);
    Router.post("/instructor/get_All_inviteby_instructor_ID", instructorInfoController.get_All_inviteby_instructor_ID);
    Router.put("/instructor/updateInviteRequest",  instructorInfoController.updateInviteRequest);
    Router.post("/instructor/addrecording_video", multerService.uploadFile(["recording_video"]).single('recording_video'), instructorInfoController.addrecording_video);
    Router.get("/instructor/generateagoratokenwithchannel", instructorScheduleController.generateAgoraToken);  
    Router.put("/instructor/setagorasessionforstartsession", instructorScheduleController.setagorasessionforstartsession); 

    /* 
    training video route
    */
    Router.post("/instructor/add/trainingvideo", multerService.uploadFile(["video"]).single('video'), instructorTrainingvideoController.addtrainingvideo);
    Router.get("/instructor/getalltrainingvideo", instructorTrainingvideoController.get_admin_alltrainingvideo);
    Router.get("/instructor/getsingletrainingvideo/:_id", instructorTrainingvideoController.get_admin_single_trainingvideo);
    Router.delete("/instructor/deletetrainingvideo/:_id", instructorTrainingvideoController.delete_admin_trainingvideo);
    Router.put('/instructor/update/trainingvideo/:_id', multerService.uploadFile(["video"]).single('video'), instructorTrainingvideoController.update_admin_trainingvideo);
    Router.put("/instructor/add/testattampt", instructorInfoController.addtestattampt);
    Router.post("/instructor/paymentwithTotaltestPrice", instructorInfoController.testPricePayment);
    Router.get("/instructor/get_all_payment", instructorInfoController.get_all_payment_byId);




    /**************************
     * END OF AUTHORIZED ROUTES
     **************************/
    return Router;
};