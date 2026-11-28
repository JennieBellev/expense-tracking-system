/**
 * Title: config.js
 * Author: Marcellino Modesto
 * Description: Stores application and database configuration.
 */

'use strict';

require('dotenv').config();

const config = {
  port: process.env.PORT || 3000,
  dbUrl: process.env.MONGODB_URI,
  dbname: 'expenseTrackerDB'
};

module.exports = config;
