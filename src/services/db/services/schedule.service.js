'use strict';
const scheduleModel = require('../models/schedules');
let instance;
/*********************************************
 * METHODS FOR HANDLING schedule MODEL QUERIES
 *********************************************/
class schedule {
	constructor() {
		//if schedule instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._scheduleController = scheduleModel;
	}
	createschedule(scheduleObj) {
		let model = new this._scheduleController(scheduleObj);
		return model.save(scheduleObj);
	}
	getscheduleDetailsByQuery(query,projection = {}){
		return this._scheduleController.find(query, projection).populate("instructor_id").populate("instructor_id.teaching_subject");
	} 

	getscheduleDetailsById(scheduleId, projection) {
		if (projection) {
			return this._scheduleController.findOne({ _id: scheduleId }, projection).populate("instructor_id");
		}
		return this._scheduleController.findOne({ _id: scheduleId }).populate("instructor_id");
	}
	getSchedulesByInstructorId(instructorId){
        return this._scheduleController.filter(schedule => schedule.instructor_id === instructorId);
    }
	updatescheduleDetailsById(scheduleId, updatedObj) {
		return this._scheduleController.findByIdAndUpdate(scheduleId, { $set : updatedObj });
	}
	updatescheduleByQuery(query, updatedObj, option) {
		return this._scheduleController.updateMany(query, { $set: updatedObj }, option);
	}
	updatescheduleStatus(instructorId, scheduleId, status) {
        return this._scheduleController.updateOne(
            { instructor_id: instructorId, 'schedule._id': scheduleId },
            { $set: { 'schedule.$.status': status } }
        );
    }
	deletescheduleById(scheduleId) {
		return this._scheduleController.findByIdAndRemove(scheduleId);
	}
}
module.exports = new schedule();
