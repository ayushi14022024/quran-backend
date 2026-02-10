


'use strict';
const watchrecordingvideosModel = require('../models/watchrecordingvideos');
let instance;
/*********************************************
 * METHODS FOR HANDLING watchrecordingvideos MODEL QUERIES
 *********************************************/
class watchrecordingvideos {
  constructor() {
    //if watchrecordingvideos instance already exists then return
    if (instance) {
      return instance;
    }
    this.instance = this;
    this._watchrecordingvideosController = watchrecordingvideosModel;
  }
  createwatchrecordingvideos(watchrecordingvideosObj) {
    let model = new this._watchrecordingvideosController(watchrecordingvideosObj);
    return model.save(watchrecordingvideosObj);
  }
  getwatchrecordingvideosDetailsByQuery(query, projection = {}) {
    return this._watchrecordingvideosController.find(query, projection)
    
      .populate("student_id")
      .populate("recordingvideo_id")
     
  }

  getwatchrecordingvideosDetailsById(watchrecordingvideosId, projection) {
    if (projection) {
      return this._watchrecordingvideosController.findOne({ _id: watchrecordingvideosId }, projection)
       
        .populate("student_id")
        .populate("recordingvideo_id")
       
    }
    return this._watchrecordingvideosController.findOne({ _id: watchrecordingvideosId })
    
      .populate("student_id")
      .populate("recordingvideo_id")
   
  }
  getwatchrecordingvideosActiveInactiveDetailsById(watchrecordingvideosId, projection) {
    if (projection) {
      return this._watchrecordingvideosController.findOne({ _id: watchrecordingvideosId });
    }
    return this._watchrecordingvideosController.findOne({ _id: watchrecordingvideosId });
  }
  updatewatchrecordingvideosDetailsById(watchrecordingvideosId, updatedObj) {
    return this._watchrecordingvideosController.findByIdAndUpdate(watchrecordingvideosId, { $set: updatedObj });
  }
  updatewatchrecordingvideosByQuery(query, updatedObj, option) {
    return this._watchrecordingvideosController.updateMany(query, { $set: updatedObj }, option);
  }
  deletewatchrecordingvideosById(watchrecordingvideosId) {
    return this._watchrecordingvideosController.findByIdAndRemove(watchrecordingvideosId);
  }
}
module.exports = new watchrecordingvideos();
