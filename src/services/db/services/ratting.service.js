


'use strict';
const rattingModel = require('../models/ratting');
let instance;
/*********************************************
 * METHODS FOR HANDLING ratting MODEL QUERIES
 *********************************************/
class ratting {
  constructor() {
    //if ratting instance already exists then return
    if (instance) {
      return instance;
    }
    this.instance = this;
    this._rattingController = rattingModel;
  }
  createratting(rattingObj) {
    let model = new this._rattingController(rattingObj);
    return model.save(rattingObj);
  }
  getrattingDetailsByQuery(query, projection = {}) {
    return this._rattingController.find(query, projection)
      .populate("instructor_id")
      .populate("student_id")
      .populate("schedule_id");
  }

  getrattingDetailsById(rattingId, projection) {
    if (projection) {
      return this._rattingController.findOne({ _id: rattingId }, projection)
        .populate("instructor_id")
        .populate("student_id")
        .populate("schedule_id");
    }
    return this._rattingController.findOne({ _id: rattingId })
      .populate("instructor_id")
      .populate("student_id")
      .populate("schedule_id");
  }

  updaterattingDetailsById(rattingId, updatedObj) {
    return this._rattingController.findByIdAndUpdate(rattingId, { $set: updatedObj });
  }
  updaterattingByQuery(query, updatedObj, option) {
    return this._rattingController.updateMany(query, { $set: updatedObj }, option);
  }
  deleterattingById(rattingId) {
    return this._rattingController.findByIdAndRemove(rattingId);
  }
}
module.exports = new ratting();
