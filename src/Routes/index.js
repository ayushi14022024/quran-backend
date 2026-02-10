// 'use strict';
// /******************************************************************
//  * EXPRESS ROUTING TO REDIRECT USER REQUEST TO THE GIVEN CONTROLLER
// ********************************************************************/
// const adminRoutes = require('./Admin/admin.routes');
// const userRoutes = require('./User/user.routes');
// const instructorRoutes = require('./instructor/instructor.routes');


// const responseHelper = require('../services/customResponse');
// const exp = require('express');
// const path = require('path');

// module.exports = (app) => {
// 	app.set("view engine", "ejs");
// 	app.use(exp.static(path.join(__dirname, "../../nw_website")));
  
  
  
// 	app.use(exp.static(path.join(__dirname, "../../public/admin-panel")))
// 	app.get(
// 	  "/quran/admin-panel/*",
// 	  exp.static(path.join(__dirname, "../../public", "admin-panel"), {
// 		maxAge: "1y",
// 	  })
// 	);
  
// 	// ---- SERVE APLICATION PATHS ---- //
// 	app.all("/quran/admin-panel/*", function (req, res) {
// 	  res.status(200).sendFile(path.join(__dirname, "../../public", "admin-panel", "index.html"));
// 	});
  
// 	app.get('/quran/quran_web', (req, res) => {
  
// 	  res.sendFile(path.join(__dirname, '../../nw_website','index.html'));
// 	});
  
// 	 app.all('/quran/quran_web/*', (req, res) => {
// 	  res.sendFile(path.join(__dirname, '../../nw_website','index.html'));
// 	});










// 	app.use((req, res, next) => {
// 		res.setHeader('Access-Control-Allow-Origin', '*');
// 		res.setHeader(
// 			'Access-Control-Allow-Methods',
// 			'GET,POST,DELETE,PUT,PATCH,OPTIONS'
// 		);
// 		res.setHeader(
// 			'Access-Control-Allow-Headers',
// 			'Content-Type,Authorization,token'
// 		);
// 		next();
// 	});
// /**
// * Handling the Default Route
// */
// 	/*app.get('/',(req,res) => {// eslint-disable-line
// 		let responseData = {};
// 		responseData.msg = 'UnAuthorized Access';
// 		return responseHelper.error(res,responseData);
// 	});*/

// 	/**
// 	* Handling Admin and User Routes with the defined path for usage
// 	*/
// 	app.use('/quran/admin',adminRoutes(app));
// 	app.use('/quran/api/v1',userRoutes(app));
// 	app.use('/quran/api/v2',instructorRoutes(app));

// 	/**
// 	 * Handling Static Files
// 	 * */
	 
// 	// app.get(
// 	// 	'/*',
// 	// 	exp.static(path.join(__dirname, '../../public', 'panel'), {
// 	// 		maxAge: '1y',
// 	// 	})
// 	// );
// 	// // ---- SERVE APLICATION PATHS ---- //
// 	// app.all('/*', function (req, res) {
// 	// 	res
// 	// 		.status(200)
// 	// 		.sendFile(path.join(__dirname, '../../public', 'panel', 'index.html'));
// 	// });


	 
// 	// app.get('/fetcht/', exp.static(path.join(__dirname, '../../public', 'fetch'), {
// 	// 	maxAge: '1y',
// 	// }));

// 	// app.all('/fetcht/*', function (req, res) {
// 	// 	res
// 	// 		.status(200)
// 	// 		.sendFile(path.join(__dirname, '../../public', 'fetcht', 'index.html'));
// 	// });
// 	/**
//  * Handling Undefined Routes {Put this route handler at the bottom}
//  */
// 	app.get('*',(req,res) => {// eslint-disable-line
// 		let responseData = {};
// 		responseData.msg = 'UnAuthorized Access';
// 		return responseHelper.error(res,responseData);
// 	});
// 	app.use((err, req, res, next)=>{
// 		res.status(500).send(err?.error?.message ?? err?.message ?? 'Internal Server Error')
// 	})
// };
















'use strict';
/******************************************************************
 * EXPRESS ROUTING TO REDIRECT USER REQUEST TO THE GIVEN CONTROLLER
********************************************************************/
const adminRoutes = require('./Admin/admin.routes');
const userRoutes = require('./User/user.routes');
const instructorRoutes = require('./instructor/instructor.routes');

const responseHelper = require('../services/customResponse');
const exp = require('express');
const path = require('path');

module.exports = (app) => {
    app.set("view engine", "ejs");

	// app.use(exp.static(path.join(__dirname, "../../nw_website")));
    // app.use(exp.static(path.join(__dirname, "../../public/admin-panel")))
	// app.get(
	//   "/quran/admin-panel/*",
	//   exp.static(path.join(__dirname, "../../public", "admin-panel"), {
	// 	maxAge: "1y",
	//   })
	// );
  
	// // ---- SERVE APLICATION PATHS ---- //
	// app.all("/quran/admin-panel/*", function (req, res) {
	//   res.status(200).sendFile(path.join(__dirname, "../../public", "admin-panel", "index.html"));
	// });
  
	// app.get('/quran/quran_web', (req, res) => {
  
	//   res.sendFile(path.join(__dirname, '../../nw_website','index.html'));
	// });
  
	//  app.all('/quran/quran_web/*', (req, res) => {
	//   res.sendFile(path.join(__dirname, '../../nw_website','index.html'));
	// });










    // Serve static files for admin-panel
    app.use('/quran/admin-panel', exp.static(path.join(__dirname, "../../public/admin-panel"), {
        maxAge: '1y',
    }));

    // Serve static files for quran_web
    app.use('/quran/web', exp.static(path.join(__dirname, "../../nw_website"), {
        maxAge: '1y',
    }));

    // Serve index.html for admin-panel
    app.get('/quran/admin-panel/*', (req, res) => {
        res.status(200).sendFile(path.join(__dirname, "../../public/admin-panel", "index.html"));
    });

    // Serve index.html for quran_web
    app.get('/quran/web/*', (req, res) => {
        res.status(200).sendFile(path.join(__dirname, "../../nw_website", "index.html"));
    });

    // CORS middleware
    app.use((req, res, next) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,PUT,PATCH,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,token');
        next();
    });

    /**
     * Handling the Default Route
     */
    // Commented out as per your provided code
    /*
    app.get('/', (req, res) => {
        let responseData = {};
        responseData.msg = 'UnAuthorized Access';
        return responseHelper.error(res, responseData);
    });
    */

    /**
     * Handling Admin and User Routes with the defined path for usage
     */
    app.use('/quran/admin', adminRoutes(app));
    app.use('/quran/api/v1', userRoutes(app));
    app.use('/quran/api/v2', instructorRoutes(app));

    /**
     * Handling Undefined Routes
     */
    app.get('*', (req, res) => {
        let responseData = {};
        responseData.msg = 'UnAuthorized Access';
        return responseHelper.error(res, responseData);
    });

    /**
     * Error Handling Middleware
     */
    app.use((err, req, res, next) => {
        res.status(500).send(err?.error?.message ?? err?.message ?? 'Internal Server Error');
    });
};
