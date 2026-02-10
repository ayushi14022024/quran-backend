require('dotenv').config()

/*************************
 * ENVIRONMENT VARIABLES 
 **************************/
module.exports = {
    databaseUrl:'',
  
// databaseUrl: 'mongodb://0.0.0.0:27017/my_storage',

    BaseUrl: 'http://',
    // BaseUrl: 'http://44.195.125.80:10040',
    jwtTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    adminJwtTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    emailTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    mobileTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    passwordResetTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    emailServiceInfo: {
        senderEmail: '',
        senderPassword: '',
        service: ''
    },

   
    bcrypt: {
        saltValue: 8
    },
    crypto: {
        secretKey: ''
    },
    aws: {
        accessKeyId: '',
        secretAccessKey: '',
        region: 'us-east-1',
        s3Bucket: 'fetch-delivery',
        s3AvatarBucket: 'fetch-avatar'
    },
  
    socialLogin: {
        google_client_id: '',
        facebook_client_id: '',
        facebook_client_secret: ''
    },

    upload_path: 'public/uploads',
    /**
     * Payumoney setup
     * */
};