/**
 * Title: index.js
 * Author: Marcellino Modesto 
 * Updated by: Jennifer Snyder
 * Date: 12/09/2026
 * Description: Main API router for the Expense Tracking System.
 */

'use strict';

const express = require('express');
const router = express.Router();
const expensesRouter = require('./expenses'); // Import the expenses router - JS
const categoriesRouter = require('./categories'); // Import the categories router - JS

router.use('/expenses', expensesRouter);
router.use('/categories', categoriesRouter);

// Welcome route to verify the API is running.
router.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the Expense Tracking System API!'
  });
});



module.exports = router;
