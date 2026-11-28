
/**
 * Title: error-handler.js
 * Author: Marcellino Modesto
 * Description: Handles application errors and undefined routes.
 */

'use strict';

// Handles requests that do not match an existing route.
const notFoundHandler = (req, res, next) => {
  const error = new Error('Not Found');
  error.status = 404;
  next(error);
};

// Handles application errors.
const errorHandler = (err, req, res, next) => {
  res.status(err.status || 500);

  res.json({
    message: err.message || 'Internal Server Error'
  });
};

module.exports = {
  notFoundHandler,
  errorHandler
};
