'use strict';
const instructorVerificationModel = require('../models/instructorverification');
let instance;
/******************************************************
 * METHODS FOR HANDLING EMAIL instructorVerification MODEL QUERIES
 *******************************************************/
class instructorVerification {
	constructor() {
		//if email instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._instructorVerificationController = instructorVerificationModel;
	}
	createinstructorVerification(instructorVerificationObj) {
		let model = new this._instructorVerificationController(instructorVerificationObj);
		return model.save(instructorVerificationObj);
	}
	async getinstructorVerificationDetailsByQuery(query) {
		try {
		  return await this._instructorVerificationController.find(query, {});;
		} catch (error) {
		  console.error('Error in getinstructorVerificationDetailsByQuery:', error);
		  throw error;  
		}
	  }
	  
	  async updateinstructorVerificationByQuery(query, updatedObj, option) {
		try {
		  return await this._instructorVerificationController.updateMany(query, { $set: updatedObj }, option);;
		} catch (error) {
		  console.error('Error in updateinstructorVerificationByQuery:', error);
		  throw error;  
		}
	  }
	  
	deleteinstructorVerificationById(id) {
		return this._instructorVerificationController.findByIdAndRemove(id);
	}
}
module.exports = new instructorVerification();
