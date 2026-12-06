/**
 * Title: index.js
 * Author: Marcellino Modesto
 * Description: Main API router for the Expense Tracking System.
 */

'use strict';

const express = require('express');
const router = express.Router();

const expensesRouter = require('./expenses');

router.use('/expenses', expensesRouter);

// Welcome route to verify the API is running.
router.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the Expense Tracking System API!'
  });
});



module.exports = router;
