'use strict';
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
/**
 * Creating Booking Schema Model
 */
const paymentSchema = new Schema({
    trans_id: {
        type: String,
        default: "",
        trim: true,
        require: true,
    },
    
    person_id: {
        // type: String,
        // default: "",
        // trim: true,
        // require: true,
        type: mongoose.Schema.Types.ObjectId,
        required: true,
    },
    subscription_data:{
    
        name: { type: String, default: "" },
        country: { type: String, default: "" },
        city: { type: String, default: "" },
        state: { type: String, default: "" },
        address_1: { type: String, default: "" },
        address_2: { type: String, default: "" },
        email: {
            type: String,
            required: true,
            trim: true,
        },
        phone_number: {
            type: String,
            trim: true,
        },
        zip_code : {
            type: Number,
            default: 0
        }, 
        totalprice : {
            type: Number,
            default: 0
        }, 
        revisionrecordhour : {
            type: Number,
            default: 0
        }, 
        totalrevisionrecordhour : {
            type: Number,
            default: 0
        },
        learninghours : {
            type: Number,
            default: 0
        },
        totallearninghours : {
            type: Number,
            default: 0
        },
        months : {
            type: Number,
            default: 0
        },
        status: {
            type: String,
            trim: true,
            default: ""
        }, 
        testpriceforteacher: {
            type: Number,
            default: 0
        },
    }
},{ timestamps: true });

module.exports = mongoose.model('payment', paymentSchema);
