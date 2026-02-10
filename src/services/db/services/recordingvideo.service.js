'use strict';
const recordingvideoModel = require('../models/recordingvideo');
let instance;
/*********************************************
 * METHODS FOR HANDLING recordingvideo MODEL QUERIES
 *********************************************/
class recordingvideo {
	constructor() {
		//if recordingvideo instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._recordingvideoController = recordingvideoModel;
	}
	createrecordingvideo(recordingvideoObj) {
		let model = new this._recordingvideoController(recordingvideoObj);
		return model.save(recordingvideoObj);
	}
	getrecordingvideoDetailsByQuery(query,projection = {}){
		return this._recordingvideoController.find(query, projection).populate("instructor_id");
	} 

	getrecordingvideoDetailsById(recordingvideoId, projection) {
		if (projection) {
			return this._recordingvideoController.findOne({ _id: recordingvideoId }, projection).populate("instructor_id");
		}
		return this._recordingvideoController.findOne({ _id: recordingvideoId }).populate("instructor_id");
	}
	getrecordingvideosByInstructorId(instructorId){
        return this._recordingvideoController.filter(recordingvideo => recordingvideo.instructor_id === instructorId);
    }
	updaterecordingvideoDetailsById(recordingvideoId, updatedObj) {
		return this._recordingvideoController.findByIdAndUpdate(recordingvideoId, { $set : updatedObj });
	}
	updaterecordingvideoByQuery(query, updatedObj, option) {
		return this._recordingvideoController.updateMany(query, { $set: updatedObj }, option);
	}

	deleterecordingvideoById(recordingvideoId) {
		return this._recordingvideoController.findByIdAndRemove(recordingvideoId);
	}
}
module.exports = new recordingvideo();
