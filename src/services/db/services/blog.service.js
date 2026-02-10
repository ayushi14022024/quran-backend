'use strict';
const blogModel = require('../models/blog');
let instance;
/*********************************************
 * METHODS FOR HANDLING blog MODEL QUERIES
 *********************************************/
class blog {
	constructor() {
		//if blog instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._blogController = blogModel;
	}
	createblog(blogObj) {
		let model = new this._blogController(blogObj);
		return model.save(blogObj);
	}
	getblogDetailsByQuery(query,projection = {}){
		return this._blogController.find(query, projection);
	} 

	getblogDetailsById(blogId, projection) {
		if (projection) {
			return this._blogController.findOne({ _id: blogId }, projection);
		}
		return this._blogController.findOne({ _id: blogId });
	}
	updateblogDetailsById(blogId, updatedObj) {
		return this._blogController.findByIdAndUpdate(blogId, { $set : updatedObj });
	}
	updateblogByQuery(query, updatedObj, option) {
		return this._blogController.updateMany(query, { $set: updatedObj }, option);
	}
	deleteblogById(blogId) {
		return this._blogController.findByIdAndRemove(blogId);
	}
}
module.exports = new blog();
