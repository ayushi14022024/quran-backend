'use strict';
const uuid = require('uuid/v4');
const path = require('path');
const multer = require('multer');
const multerS3 = require('multer-s3');
const aws = require('aws-sdk');
const fs = require('fs')
const config = require('../../config/environments');
aws.config.update({
	secretAccessKey: config.aws.secretAccessKey,
	accessKeyId: config.aws.accessKeyId,
	region: config.aws.region
});
const s3 = new aws.S3();
/*const maxSize = 1 * 1000 * 1000;*/
// let _fileStorage = (type) => {
// 	let bucketName = '';
	
// 	try {
// 		for (let i = 0; i < type.length; i++) {
// 			const element = type[i];
			
			
// 			if(element === 'file') {
// 				bucketName = config.aws.s3Bucket;
// 			}else if(element === 'avatar') {
// 				bucketName = config.aws.s3Bucket;
// 			}else if(element === 'banner'){
// 				bucketName = config.aws.s3Bucket;
// 			}else if(element === 'blog_pic'){
// 				bucketName = config.aws.s3Bucket;
// 			}else if(element === 'course_pic'){
// 				bucketName = config.aws.s3Bucket;
// 			}else if(element === 'video'){
// 				bucketName = config.aws.s3Bucket;
// 			}else if(element === 'upload_pic'){
// 				bucketName = config.aws.s3Bucket;
// 			}else if(element === 'upload_video'){
// 				bucketName = config.aws.s3Bucket;
// 			}else if(element === 'upload_recitation'){
// 				bucketName = config.aws.s3Bucket;
// 			}
// 			else {
// 				return new Error('Invalid type for aws s3 service');
// 			}
		
// 			return multer({
// 				storage: multerS3({
// 					s3: s3,
// 					bucket: bucketName,
// 					contentType: multerS3.AUTO_CONTENT_TYPE,
// 					metadata: function (req, file, cb) {//eslint-disable-inline
// 						cb(null,{
// 							fileName: file.originalname,
// 							mimetype: file.mimetype,
// 							/*fileSize: maxSize*/
// 						});
// 					},
// 					key: function (req, file, cb) {//eslint-disable-inine
// 						let uploadedFileName = uuid() + '-' + file.fieldname + Date.now() + path.extname(file.originalname);
// 						cb(null, uploadedFileName);
// 					}
// 				})
// 			});
// 		}
		
// 	}catch(error) {
// 		return error;
// 	}
// };



const _fileStorage = (type) => {
	let bucketName = '';
  
	try {
	  for (let i = 0; i < type.length; i++) {
		const element = type[i];
  
		if (element === 'file' || element === 'avatar' || element === 'banner' || element === 'blog_pic' || element === 'author_pic' ||
			element === 'profile_pic' || element === 'course_pic' || element === 'video' || element === 'upload_pic' || element ===
			'upload_video' || element === 'upload_recitation' || element === 'ijazah_document' || element ==="about_video"  || element ==="recording_video"   ) {
		  bucketName = config.aws.s3Bucket;
		} else {
		  return new Error('Invalid type for aws s3 service');
		}
  
		return multer({
		  storage: multerS3({
			s3: s3,
			bucket: bucketName,
			contentType: multerS3.AUTO_CONTENT_TYPE,
			metadata: function (req, file, cb) {
			  cb(null, {
				fileName: file.originalname,
				mimetype: file.mimetype,
			  });
			},
			key: function (req, file, cb) {
			  let uploadedFileName = uuid() + '-' + file.fieldname + Date.now() + path.extname(file.originalname);
			  cb(null, uploadedFileName);
			}
		  })
		});
	  }
	} catch (error) {
	  return error;
	}
  };
  
  // Multer middleware setup for handling file uploads
  const uploadFile = (type) => {
	const upload = _fileStorage(type);
	return upload;
  };
  
  
 





let _deleteImageObject = (imgKey) => {
	let params = {
		Bucket: config.aws.s3Bucket,
		Key: imgKey
	};
	return new Promise((resolve,reject)=>{
		s3.deleteObject(params, function(err, data) {
			if (err) reject(err.stack);	// an error occurred
			else  resolve(data);	// successful response
		});
	});
};

const generateImageUrl = async (files) => {
	try {
	  const fileContent = fs.readFileSync(files.path);
	  const params = {
		Bucket: config.aws.s3Bucket,
		Key: `file/${Date.now()}_${files.originalname}`,
		Body: fileContent,
	  };
  
	  const data = await s3.upload(params).promise();
	  console.log("Image uploaded to:", data.Location);
  
	  // Delete the uploaded file from the local filesystem
	  fs.unlinkSync(files.path);
	  console.log(`${files.originalname} deleted after upload`);
  
	  return data.Location;
	} catch (error) {
	  console.error("Error in Uploading Files:", error);

	  // Re-throw the error to be caught at the higher level
	  throw new Error("Error in Uploading Files");
	}
  };
  


module.exports = {
	// uploadFile: _fileStorage,
	uploadFile: uploadFile,
	deleteFile: _deleteImageObject,
	generateImageUrl
};
