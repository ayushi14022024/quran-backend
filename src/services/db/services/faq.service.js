'use strict';
const faqModel = require('../models/faq');
let instance;
/*********************************************
 * METHODS FOR HANDLING faq MODEL QUERIES
 *********************************************/
class faq {
	constructor() {
		//if faq instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._faqController = faqModel;
	}
	createfaq(faqObj) {
		let model = new this._faqController(faqObj);
		return model.save(faqObj);
	}
	getfaqDetailsByQuery(query,projection = {}){
		return this._faqController.find(query, projection);
	} 

	getfaqDetailsById(faqId, projection) {
		if (projection) {
			return this._faqController.findOne({ _id: faqId }, projection);
		}
		return this._faqController.findOne({ _id: faqId });
	}
	updatefaqDetailsById(faqId, updatedObj) {
		return this._faqController.findByIdAndUpdate(faqId, { $set : updatedObj });
	}
	updatefaqByQuery(query, updatedObj, option) {
		return this._faqController.updateMany(query, { $set: updatedObj }, option);
	}
	deletefaqById(faqId) {
		return this._faqController.findByIdAndRemove(faqId);
	}
}
module.exports = new faq();
