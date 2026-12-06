/**
 * Title: index.js
 * Author: Marcellino Modesto, Leslie Espino, Jennifer Snyder
 * Date: 11/28/2026
 * Description: Handles expense API requests (list all, create, summary, and read by ID).
 */

"use strict";

const express = require("express");
const { mongo } = require("../../utils/mongo");
const { ObjectId } = require("mongodb");
const router = express.Router();

// ==================================================
// Sprint 1 - Student C - Jennifer Snyder
// ==================================================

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

// Sprint 2 - Student C - Jennifer Snyder
// GET /api/expenses/search - added by Jennie Snyder
router.get("/search", async (req, res, next) => {
  try {
    const { q, categoryId } = req.query;
    const filter = {};

    if (typeof q === "string" && q.trim().length > 0) {
      const escapedQuery = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.description = { $regex: escapedQuery, $options: "i" };
    }

    if (categoryId !== undefined && String(categoryId).trim() !== "") {
      const parsedCategoryId = Number(categoryId);
      if (!Number.isInteger(parsedCategoryId)) {
        return res.status(400).json({
          message: "Invalid categoryId. Must be a whole number.",
        });
      }
      filter.categoryId = parsedCategoryId;
    }

    await mongo(async (db) => {
      const expenses = await db.collection("Expenses").find(filter).toArray();
      res.status(200).json(expenses);
    }, next);
  } catch (err) {
    console.error("Error searching expenses:", err);
    next(err);
  }
});

// ==================================================
// Sprint 1 - Student A - Leslie Espino
// ==================================================

/**
 * Author: Leslie Espino
 * Date: 11/26/2026
 * Task: Create Expense
 * Description: Validates expense information, verifies the
 * user and category, and creates a new expense in MongoDB.
 */

// POST /api/expenses
router.post("/", async (req, res, next) => {
  const { userId, categoryId, amount, description, date } = req.body || {};

  // Validate expense information.
  if (
    !Number.isInteger(userId) ||
    !Number.isInteger(categoryId) ||
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    typeof description !== "string" ||
    !description.trim() ||
    typeof date !== "string" ||
    isNaN(Date.parse(date))
  ) {
    return res.status(400).json({
      message: "Valid expense information is required.",
    });
  }

  await mongo(async (db) => {
    // Verify that the user exists.
    const user = await db.collection("Users").findOne({
      userId: userId,
    });

    if (!user) {
      return res.status(400).json({
        message: "User not found.",
      });
    }

    // Verify that the category belongs to the user.
    const category = await db.collection("Categories").findOne({
      categoryId: categoryId,
      userId: userId,
    });

    if (!category) {
      return res.status(400).json({
        message: "Invalid category for this user.",
      });
    }

    const now = new Date();

    // Create the expense record.
    const expense = {
      userId: userId,
      categoryId: categoryId,
      amount: amount,
      description: description.trim(),
      date: new Date(date),
      dateCreated: now,
      dateModified: now,
    };

    // Insert the expense into the database.
    const result = await db.collection("Expenses").insertOne(expense);

    res.status(201).json({
      ...expense,
      _id: result.insertedId,
    });
  }, next);
});

// ==================================================
// Sprint 1 - Student B - Marcellino Modesto
// ==================================================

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

// ==================================================
// Sprint 2 - Student B - Marcellino Modesto
// ==================================================

// DELETE an expense by ID
router.delete("/:id", async (req, res, next) => {
  try {
    // Get ID from Expenses database
    const { id } = req.params;

    await mongo(async (db) => {
      const result = await db.collection("Expenses").deleteOne({
        _id: id,
      });
      if (result.deletedCount === 0) {
        return res.status(404).send({
          message: "Expense not found",
        });
      }
      res.send({
        message: "Expense successfully deleted",
        id: id,
      });
    }, next);
  } catch (err) {
    console.error(err);
    next(err);
  }
});

module.exports = router;
