/**
 * Title: index.js
 * Author: Jennifer Snyder
 * Date: 12/09/2026
 * Description: Handles category API requests (list all categories and search categories).
 */

"use strict";

const express = require("express");
const { mongo } = require("../../utils/mongo");
const router = express.Router();

// ==================================================
// Sprint 3 - Student C - Jennifer Snyder
// ==================================================

// GET /api/categories
// Retrieves all categories from the Categories collection.
router.get("/", async (req, res, next) => {
  try {
    await mongo(async (db) => {
      const categories = await db.collection("Categories").find({}).toArray();
      res.status(200).json(categories);
    }, next);
  } catch (err) {
    console.error("Error retrieving categories:", err);
    next(err);
  }
});

// ==================================================
// Sprint 4 - Student C - Jennifer Snyder
// ==================================================

// GET /api/categories/search?q=<keyword>
// Searches categories by name or description (case-insensitive).
router.get("/search", async (req, res, next) => {
  try {
    const q = (req.query.q || "").trim();

    const filter = q
      ? {
          $or: [
            { name: { $regex: q, $options: "i" } },
            { description: { $regex: q, $options: "i" } },
          ],
        }
      : {};

    await mongo(async (db) => {
      const categories = await db
        .collection("Categories")
        .find(filter)
        .toArray();
      res.status(200).json(categories);
    }, next);
  } catch (err) {
    console.error("Error searching categories:", err);
    next(err);
  }
});

// ==================================================
// Sprint 3 - Student B - Marcellino Modesto
// ==================================================
// GET /api/categories/:id
router.get("/:id", async (req, res, next) => {
  // Get the category ID from the URL.
  const categoryId = req.params.id;

  if (!categoryId || categoryId.trim().length === 0) {
    return res.status(400).json({
      message: "Invalid category ID",
    });
  }

  await mongo(async (db) => {
    const id = Number(categoryId.trim());

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const category = await db.collection("Categories").findOne({
      categoryId: id,
    });

    if (category === null) {
      return res.status(404).json({
        message: "Category not found",
      });
    } else {
      return res.status(200).json(category);
    }
  }, next);
});
module.exports = router;
