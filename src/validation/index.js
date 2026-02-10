/**
 * JOI Validation Schemas
 */
module.exports = {
	authSchema: require('./schemas/auth'),
	userInfoSchema: require('./schemas/user'),
	adminSchema: require('./schemas/admin'),
	adminInfoSchema:require('./schemas/admin.auth'),
	ContactSchema: require('./schemas/contact'),
	CourseSchema: require('./schemas/course'),
	HelpSchema: require('./schemas/help'),
	instructorInfoSchema: require('./schemas/instructor'),
	instructorAuthSchema: require('./schemas/instructor.auth'),
	instructorScheduleSchema: require('./schemas/schedule'),
};
