'use strict';
const instructorModel = require('../models/instructor');
let instance;
/*********************************************
 * METHODS FOR HANDLING instructor MODEL QUERIES
 *********************************************/
class instructor {
	constructor() {
		//if instructor instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._instructorController = instructorModel;
	}
	createinstructor(instructorObj) {
		let model = new this._instructorController(instructorObj);
		return model.save(instructorObj);
	}
	getinstructorDetailsByQuery(query,projection = {}){
		return this._instructorController.find(query, projection).populate("teaching_subject");
	} 

	getinstructorDetailsById(instructorId, projection) {
		if (projection) {
			return this._instructorController.findOne({ _id: instructorId }, projection).populate("teaching_subject");
		}
		return this._instructorController.findOne({ _id: instructorId }).populate("teaching_subject");
	}
	getinstructorActiveInactiveDetailsById(instructorId, projection) {
		if (projection) {
			return this._instructorController.findOne({ _id: instructorId });
		}
		return this._instructorController.findOne({ _id: instructorId });
	}
	updateinstructorDetailsById(instructorId, updatedObj) {
		return this._instructorController.findByIdAndUpdate(instructorId, { $set : updatedObj });
	}
	updateinstructorByQuery(query, updatedObj, option) {
		return this._instructorController.updateMany(query, { $set: updatedObj }, option);
	}
	deleteinstructorById(instructorId) {
		return this._instructorController.findByIdAndRemove(instructorId);
	}
}
module.exports = new instructor();
