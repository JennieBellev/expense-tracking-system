
/**
 * Title: app.js
 * Author: Marcellino Modesto
 * Description: Configures the Expense Tracking System Express application.
 */

'use strict';

//Creates express application
const express = require('express');
const cors = require('cors');

const { notFoundHandler, errorHandler } = require('./utils/error-handler');
const indexRouter = require('./routes/index');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// API routes
app.use('/api', indexRouter);

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
