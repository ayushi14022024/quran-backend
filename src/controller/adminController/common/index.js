
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminCommonController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const InviterequestDbHandler = dbService.Invite;
const userDbHandler = dbService.User;
const paymentModel = dbService.payment;
module.exports = {
    get_purchase_price: async (req, res) => {
   console.log(req.body,"price.............");
   
        try {
            let responseData = {};
        let hours=5;
        let ammount = 8.99;
        let learning_hours=req.body.learning_hours;
        let parental_watch=req.body.parental_watch;
        let revision_record=req.body.revision_record;
        let revision_record_hour=req.body.revision_record_hour;
        if (learning_hours=="") {
            responseData.msg = "Please Choose how many hours you want to learn per month. "
            return responseHelper.error(res, responseData);
        }
        if (revision_record=="true" && revision_record_hour=="") {
            responseData.msg = "Please Choose how many hours you want to record. "
            return responseHelper.error(res, responseData);
        }
        if (!req.body || Object.keys(req.body).length === 0) {
            responseData.msg = "Please choose how many hours you want to learn per month.";
            return responseHelper.error(res, responseData);
        }
        if(learning_hours=="5" && parental_watch=="false" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount;
            return responseHelper.success(res, responseData);
        }
        if(learning_hours=="10" && parental_watch=="false" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+4;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="15" && parental_watch=="false" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+7;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="20" && parental_watch=="false" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+12;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="25" && parental_watch=="false" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+17;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="30" && parental_watch=="false" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+21;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="45" && parental_watch=="false" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+36;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="60" && parental_watch=="false" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+51;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="75" && parental_watch=="false" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+66;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="90" && parental_watch=="false" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+79;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="120" && parental_watch=="false" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+106;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="150" && parental_watch=="false" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+131;
            return responseHelper.success(res, responseData);
        };
//parental_watch=="false"

if(learning_hours=="5" && parental_watch=="false" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
}
if(learning_hours=="10" && parental_watch=="false" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+4+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="15" && parental_watch=="false" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+7+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="20" && parental_watch=="false" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+12+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="25" && parental_watch=="false" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+17+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="30" && parental_watch=="false" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+21+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="45" && parental_watch=="false" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+36+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="60" && parental_watch=="false" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+51+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="75" && parental_watch=="false" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+66+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="90" && parental_watch=="false" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+79+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="120" && parental_watch=="false" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+106+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="150" && parental_watch=="false" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+131+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};

        //  parental_watch=="true"



        if(learning_hours=="5" && parental_watch=="true" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+2;
            return responseHelper.success(res, responseData);
        }
        if(learning_hours=="10" && parental_watch=="true" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+4+3;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="15" && parental_watch=="true" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+7+4;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="20" && parental_watch=="true" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+12+5;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="25" && parental_watch=="true" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+17+6;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="30" && parental_watch=="true" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+21+7;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="45" && parental_watch=="true" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+36+10;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="60" && parental_watch=="true" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+51+13;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="75" && parental_watch=="true" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+66+16;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="90" && parental_watch=="true" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+79+19;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="120" && parental_watch=="true" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+106+25;
            return responseHelper.success(res, responseData);
        };
        if(learning_hours=="150" && parental_watch=="true" && revision_record=="false" ){
            responseData.msg = "Data fetched successfully.";
            responseData.data = ammount+131+31;
            return responseHelper.success(res, responseData);
        };

//revision_record=true



if(learning_hours=="5" && parental_watch=="true" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+2+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
  
}
if(learning_hours=="10" && parental_watch=="true" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+4+3+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="15" && parental_watch=="true" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+7+4+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="20" && parental_watch=="true" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+12+5+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="25" && parental_watch=="true" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+17+6+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="30" && parental_watch=="true" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+21+7+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="45" && parental_watch=="true" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+36+10+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="60" && parental_watch=="true" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+51+13+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="75" && parental_watch=="true" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+66+16+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="90" && parental_watch=="true" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+79+19+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="120" && parental_watch=="true" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+106+25+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};
if(learning_hours=="150" && parental_watch=="true" && revision_record=="true" ){
    responseData.msg = "Data fetched successfully.";
    responseData.data = ammount+131+31+(revision_record_hour*2);
    return responseHelper.success(res, responseData);
};

        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },

    totaltaughtstudentbyteacherId: async (req, res) => {
        let responseData = {};
        try {
            const Invitedata = {
                instructor_id: req.body.instructor_id,
                status: "accept"
            };
    
            console.log(Invitedata, "invite data..........");
    
            const getInstructorInviteList = await InviterequestDbHandler.getinviteDetailsByQuery(Invitedata);
    
            console.log(getInstructorInviteList, "total invite.....");
    
            // Create a map to store the first occurrence of each student_id._id
            const studentMap = new Map();
    
            // Filter the list to include only the first entry for each student_id._id
            const filteredList = getInstructorInviteList.filter(entry => {
                const studentId = entry.student_id._id;
                if (!studentMap.has(studentId)) {
                    studentMap.set(studentId, true);
                    return true;
                }
                return false;
            });
    
            responseData.msg = "Data fetched successfully.";
            responseData.data = filteredList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    
    get_admin_all_payment: async (req, res) => {
  console.log("get all [payment by admin.......");
  
        try {
            let responseData = {};
           
    const qurry={
       
    }
            
            const paymentdata = await paymentModel.getPaymentDetailsByQueryWithPersonPopulate(qurry);
             if (!paymentdata) {
                responseData.msg = "No Such payment exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully .";
            responseData.data = paymentdata;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  recordingvideo data with error::', error);
            responseData.msg = 'failed to fetch recordingvideo data'
            return responseHelper.error(res, responseData);
        }
    },

    get_admin_single_payment: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const paymentdata = await paymentModel.getpaymentdatabyidwithpopulation(_id);
            if (!paymentdata) {
                responseData.msg = "No Such paymentdata exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = paymentdata;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  payment data with error::', error);
            responseData.msg = 'failed to fetch payment data'
            return responseHelper.error(res, responseData);
        }
    },
};