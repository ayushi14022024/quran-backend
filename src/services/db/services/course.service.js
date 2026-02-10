'use strict';
const courseModel = require('../models/course');
let instance;
/*********************************************
 * METHODS FOR HANDLING course MODEL QUERIES
 *********************************************/
class course {
	constructor() {
		//if course instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._courseController = courseModel;
	}
	createcourse(courseObj) {
		let model = new this._courseController(courseObj);
		return model.save(courseObj);
	}
	getcourseDetailsByQuery(query,projection = {}){
		return this._courseController.find(query, projection);
	} 
	getCourseByTitle(courseTitle, projection) {
		if (projection) {
			return this._courseController.findOne({ course_title: courseTitle }, projection);
		}
		return this._courseController.findOne({ course_title: courseTitle });
	}
	getcourseDetailsById(courseId, projection) {
		if (projection) {
			return this._courseController.findOne({ _id: courseId }, projection);
		}
		return this._courseController.findOne({ _id: courseId });
	}
	updatecourseDetailsById(courseId, updatedObj) {
		return this._courseController.findByIdAndUpdate(courseId, { $set : updatedObj });
	}
	updatecourseByQuery(query, updatedObj, option) {
		return this._courseController.updateMany(query, { $set: updatedObj }, option);
	}
	deletecourseById(courseId) {
		return this._courseController.findByIdAndRemove(courseId);
	}
}
module.exports = new course();
