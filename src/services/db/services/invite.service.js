


'use strict';
const inviteModel = require('../models/invite');
let instance;
/*********************************************
 * METHODS FOR HANDLING invite MODEL QUERIES
 *********************************************/
class invite {
  constructor() {
    //if invite instance already exists then return
    if (instance) {
      return instance;
    }
    this.instance = this;
    this._inviteController = inviteModel;
  }
  createinvite(inviteObj) {
    let model = new this._inviteController(inviteObj);
    return model.save(inviteObj);
  }
  getinviteDetailsByQuery(query, projection = {}) {
    return this._inviteController.find(query, projection)
      .populate("instructor_id")
      .populate("student_id")
      .populate("subject")
      .populate("schedule_id");
  }

  getinviteDetailsById(inviteId, projection) {
    if (projection) {
      return this._inviteController.findOne({ _id: inviteId }, projection)
        .populate("instructor_id")
        .populate("student_id")
        .populate("subject")
        .populate("schedule_id");
    }
    return this._inviteController.findOne({ _id: inviteId })
      .populate("instructor_id")
      .populate("student_id")
      .populate("subject")
      .populate("schedule_id");
  }
  getinviteActiveInactiveDetailsById(inviteId, projection) {
    if (projection) {
      return this._inviteController.findOne({ _id: inviteId });
    }
    return this._inviteController.findOne({ _id: inviteId });
  }
  updateinviteDetailsById(inviteId, updatedObj) {
    return this._inviteController.findByIdAndUpdate(inviteId, { $set: updatedObj });
  }
  updateinviteByQuery(query, updatedObj, option) {
    return this._inviteController.updateMany(query, { $set: updatedObj }, option);
  }
  deleteinviteById(inviteId) {
    return this._inviteController.findByIdAndRemove(inviteId);
  }
}
module.exports = new invite();
