


'use strict';
const paymentModel = require('../models/payment');
let instance;
/*********************************************
 * METHODS FOR HANDLING payment MODEL QUERIES
 *********************************************/
class payment {
  constructor() {
    //if payment instance already exists then return
    if (instance) {
      return instance;
    }
    this.instance = this;
    this._paymentController = paymentModel;
  }
  createpayment(paymentObj) {
    let model = new this._paymentController(paymentObj);
    return model.save(paymentObj);
  }
  getpaymentDetailsByQuery(query, projection = {}) {
    return this._paymentController.find(query, projection)
 
  }

 async getPaymentDetailsByQueryWithPersonPopulate(query, projection = {}) {
    const payments = await this._paymentController.find(query, projection);
  
    // Use Promise.all to populate `person_id` from either `Users` or `instructors`
    const populatedPayments = await Promise.all(
      payments.map(async (payment) => {
        let populatedPayment = await payment.populate({ path: 'person_id', model: 'Users' }).execPopulate();
  
        // If `person_id` is not found in `Users`, try `instructors`
        if (!populatedPayment.person_id) {
          populatedPayment = await payment.populate({ path: 'person_id', model: 'instructors' }).execPopulate();
        }
  
        return populatedPayment;
      })
    );
  
    return populatedPayments;
  }
  

  async getpaymentdatabyidwithpopulation(paymentId, projection = {}) {
    const payment = await this._paymentController.findOne({ _id: paymentId }, projection);
  
    if (!payment) return null; // Handle case if payment is not found
  
    // Try populating from 'Users' first
    let populatedPayment = await payment.populate({ path: 'person_id', model: 'Users' }).execPopulate();
  
    // If 'person_id' is still not populated, try 'instructors'
    if (!populatedPayment.person_id) {
      populatedPayment = await payment.populate({ path: 'person_id', model: 'instructors' }).execPopulate();
    }
  
    return populatedPayment;
  }
  


  getpaymentDetailsById(paymentId, projection) {
    if (projection) {
      return this._paymentController.findOne({ _id: paymentId }, projection)
 
    }
    return this._paymentController.findOne({ _id: paymentId })
 
  }
  getpaymentActiveInactiveDetailsById(paymentId, projection) {
    if (projection) {
      return this._paymentController.findOne({ _id: paymentId });
    }
    return this._paymentController.findOne({ _id: paymentId });
  }
  updatepaymentDetailsById(paymentId, updatedObj) {
    return this._paymentController.findByIdAndUpdate(paymentId, { $set: updatedObj });
  }
  updatepaymentByQuery(query, updatedObj, option) {
    return this._paymentController.updateMany(query, { $set: updatedObj }, option);
  }
  deletepaymentById(paymentId) {
    return this._paymentController.findByIdAndRemove(paymentId);
  }
}
module.exports = new payment();
