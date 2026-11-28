/**
 * Title: index.js
 * Author: Marcellino Modesto, Jennifer Snyder
 * Date: 11/28/2026
 * Description: Handles expense API requests (list all, summary, and read by ID).
 */

"use strict";

const express = require("express");
const { mongo } = require("../../utils/mongo");
const { ObjectId } = require("mongodb");
const router = express.Router();

// GET /api/expenses
// Retrieves all expenses from the Expenses collection.
router.get("/", async (req, res, next) => {
  try {
    await mongo(async (db) => {
      const expenses = await db.collection("Expenses").find({}).toArray();
      res.status(200).json(expenses);
    }, next);
  } catch (err) {
    console.error("Error retrieving expenses:", err);
    next(err);
  }
});

// GET /api/expenses/summary
// Calculates the total expenses for each category.
router.get("/summary", async (req, res, next) => {
  await mongo(async (db) => {
    const summary = await db
      .collection("Expenses")
      .aggregate([
        {
          $group: {
            _id: "$categoryId",
            total: { $sum: "$amount" },
          },
        },
        {
          $lookup: {
            from: "Categories",
            localField: "_id",
            foreignField: "categoryId",
            as: "category",
          },
        },
        {
          $unwind: "$category",
        },
        {
          $project: {
            _id: 0,
            categoryId: "$_id",
            categoryName: "$category.name",
            total: 1,
          },
        },
        {
          $sort: {
            categoryName: 1,
          },
        },
      ])
      .toArray();

    res.status(200).json(summary);
  }, next);
});

// GET /api/expenses/:id
router.get("/:id", async (req, res, next) => {
  // Get the expense ID from the URL
  const expenseId = req.params.id;

  if (!expenseId || expenseId.trim().length === 0) {
    return res.status(400).json({
      message: "Invalid expense ID",
    });
  }

  await mongo(async (db) => {
    const expense = await db.collection("Expenses").findOne({
      _id: expenseId,
    });
    if (expense === null) {
      return res.status(404).json({
        message: "Expense not found",
      });
    } else {
      return res.status(200).json(expense);
    }
  }, next);
});

module.exports = router;