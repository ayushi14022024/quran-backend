'use strict';
const trainingvideoModel = require('../models/trainingvideo');
let instance;
/*********************************************
 * METHODS FOR HANDLING trainingvideo MODEL QUERIES
 *********************************************/
class trainingvideo {
	constructor() {
		//if trainingvideo instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._trainingvideoController = trainingvideoModel;
	}
	createtrainingvideo(trainingvideoObj) {
		let model = new this._trainingvideoController(trainingvideoObj);
		return model.save(trainingvideoObj);
	}
	gettrainingvideoDetailsByQuery(query,projection = {}){
		return this._trainingvideoController.find(query, projection);
	} 

	gettrainingvideoDetailsById(trainingvideoId, projection) {
		if (projection) {
			return this._trainingvideoController.findOne({ _id: trainingvideoId }, projection);
		}
		return this._trainingvideoController.findOne({ _id: trainingvideoId });
	}
	updatetrainingvideoDetailsById(trainingvideoId, updatedObj) {
		return this._trainingvideoController.findByIdAndUpdate(trainingvideoId, { $set : updatedObj });
	}
	updatetrainingvideoByQuery(query, updatedObj, option) {
		return this._trainingvideoController.updateMany(query, { $set: updatedObj }, option);
	}
	deletetrainingvideoById(trainingvideoId) {
		return this._trainingvideoController.findByIdAndRemove(trainingvideoId);
	}
}
module.exports = new trainingvideo();
