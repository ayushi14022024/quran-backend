const JoiBase = require('@hapi/joi');
const JoiDate = require("@hapi/joi-date");

const Joi = JoiBase.extend(JoiDate);
/**
 * JOI Validation Schema for Auth Route
 */
module.exports = {
	
	add_instructorschedule: Joi.object().keys({
    



		// schedule_title: Joi
		// .string()
		// .trim()
		// .required()
		// .label("Schedule Title"),
		// instructor_id: Joi
		// 	.string()
		// 	.trim()
		// 	.required()
		// 	.label("Instructor"),
            // discription: Joi
			// .string()
			// .trim()
			// .required()
			// .label('Discription'),
            date: Joi
			.string()
			.trim()
			.required()
			.label('Day'),

            // end_date: Joi
            // .string()
            // .trim()
            // .required()
            // .label("End Date"),
            start_time: Joi
                .string()
                .trim()
                .required()
                .label("Start Time"),
            
                end_time: Joi
                .string()
                .trim()
                .required()
                .label('End Time'),          
                // duration: Joi.number().required().label('Duration'),
		
	}),
	update_instructorschedule: Joi.object().keys({
		// schedule_title: Joi
		// .string()
		// .trim()
		// .required()
		// .label("Schedule Title"),
		instructor_id: Joi
			.string()
			.trim()
			.required()
			.label("Instructor"),
            // discription: Joi
			// .string()
			// .trim()
			// .required()
			// .label('Discription'),
            // start_date: Joi
			// .string()
			// .trim()
			// .required()
			// .label('Start Date'),

            date: Joi
            .string()
            .trim()
            .required()
            .label("Day"),
            start_time: Joi
                .string()
                .trim()
                .required()
                .label("Start Time"),
            
                end_time: Joi
                .string()
                .trim()
                .required()
                .label('End Time'),          
                // duration: Joi.number().required().label('Duration'),
	})
	
};
