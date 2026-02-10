'use strict';

const trainingvideo = require('../models/trainingvideo');

/***********************************************
 * SERVICE FOR HANDLING MONGODB QUERIES
 ***********************************************/
module.exports = {
	

	User: require('./user.service'),
	Verification: require('./verification.service'),
	AdminVerification:require('./admin.verification.service'),
	Admin: require('./admin.service'),
	Content:require("./content.service"),
	Contact:require("./contact.service"),
	help:require("./help.service"),
	Banner:require("./banner.service"),
	Course:require("./course.service"),
	helpinfo:require("./helpinfo.service"),
	blog:require("./blog.service"),
	instructor:require("./instructor.service"),
	schedule:require("./schedule.service"),
	instructorVerification:require("./instructorverification.service"),
	trainingvideo:require("./trainingvideo.service"),
	Invite:require("./invite.service"),
	Faq:require("./faq.service"),
	Recordingvideo:require("./recordingvideo.service"),
	ratting:require("./ratting.service"),
	payment:require("./payment.service"),
	watchrecordingvideo:require("./watchrecordingvideo.service"),
};
