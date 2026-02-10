const JoiBase = require('@hapi/joi');
const JoiDate = require("@hapi/joi-date");

const Joi = JoiBase.extend(JoiDate);
/**
 * JOI Validation Schema for Auth Route
 */
module.exports = {
	
	add_course: Joi.object().keys({
	
		course_title: Joi
		.string()
		.trim()
		.required()
		.label("Title"),
		course_content: Joi
			.string()
			.trim()
			.required()
			.label("Content"),
		
            course_pic :Joi
            .string()
            .trim()
            .required()
            .label("Picture"),
			discription :Joi
            .string()
            .trim()
            .required()
            .label("Discription")
		
	}),
	update_course: Joi.object().keys({
		course_title: Joi
		.string()
		.trim()
		.required()
		.label("Title"),
		course_content: Joi
			.string()
			.trim()
            .required()
			.label("Content"),
		
            course_pic :Joi
            .string()
            .trim()
            .required()
            .label("Picture"),
			discription :Joi
            .string()
            .trim()
            .required()
            .label("Discription")
            
	})
	
};
