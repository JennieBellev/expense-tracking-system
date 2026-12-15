/**
 * Title: index.js
 * Authors: Jennifer Snyder, Leslie Espino
 * Date: 12/10/2026
 * Description: Handles category API requests
 * (list, search, and create categories).
 */

"use strict";

const express = require("express");
const { mongo } = require("../../utils/mongo");
const router = express.Router();

// ================================================
// Sprint 3 - Student C - Jennifer Snyder
// ================================================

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

// ================================================
// Sprint 4 - Student C - Jennifer Snyder
// ================================================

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
// Retrieves an individual category using its numeric category ID.
router.get("/:id", async (req, res, next) => {
  const categoryId = req.params.id;

  if (!categoryId || categoryId.trim().length === 0) {
    return res.status(400).json({
      message: "Invalid category ID",
    });
  }

  const id = Number(categoryId.trim());

  if (!Number.isInteger(id)) {
    return res.status(400).json({
      message: "Invalid category ID",
    });
  }

  await mongo(async (db) => {
    const category = await db.collection("Categories").findOne({
      categoryId: id,
    });

    if (category === null) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    return res.status(200).json(category);
  }, next);
});

// ================================================
// Sprint 3 - Student A - Leslie Espino
// Date: 12/10/2026
// Task: Create Category
// ================================================

// POST /api/categories
// Creates a category associated with an existing user.
router.post("/", async (req, res, next) => {
  const { userId, categoryId, name, description } = req.body;

  if (
    !Number.isInteger(userId) ||
    userId <= 0 ||
    !Number.isInteger(categoryId) ||
    categoryId <= 0 ||
    typeof name !== "string" ||
    !name.trim() ||
    typeof description !== "string"
  ) {
    return res.status(400).json({
      message: "Invalid category information.",
    });
  }

  await mongo(async (db) => {
    const user = await db.collection("Users").findOne({
      userId: userId,
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    const existingCategory = await db.collection("Categories").findOne({
      userId: userId,
      categoryId: categoryId,
    });

    if (existingCategory) {
      return res.status(400).json({
        message: "Category ID already exists for this user.",
      });
    }

    const now = new Date();

    const category = {
      userId: userId,
      categoryId: categoryId,
      name: name.trim(),
      description: description.trim(),
      dateCreated: now,
      dateModified: now,
    };

    const result = await db.collection("Categories").insertOne(category);

    res.status(201).json({
      ...category,
      _id: result.insertedId,
    });
  }, next);
});

// ==================================================
// Sprint 4 - Student B - Marcellino Modesto
// ==================================================

const { ObjectId } = require("mongodb");

// ==================================================
// Sprint 4 - Student B - Marcellino Modesto
// ==================================================

// DELETE a category by ID
router.delete("/:id", async (req, res, next) => {
  try {
    // Get ID from Categories database
    const { id } = req.params;

    await mongo(async (db) => {
      const filter = ObjectId.isValid(id)
        ? { _id: { $in: [id, new ObjectId(id)] } }
        : { _id: id };

      const result = await db.collection("Categories").deleteOne(filter);

      if (result.deletedCount === 0) {
        return res.status(404).send({
          message: "Category not found",
        });
      }

      res.send({
        message: "Category successfully deleted",
        id: id,
      });
    }, next);
  } catch (err) {
    console.error(err);
    next(err);
  }
});

// ================================================
// Sprint 4 - Student A - Leslie Espino
// Date: 12/13/2026
// Task: Update Category
// ================================================

// PUT /api/categories/:id
// Updates the name and description of an existing category.
router.put("/:id", async (req, res, next) => {
  const categoryId = Number(req.params.id);
  const { name, description } = req.body || {};

  if (
    !Number.isInteger(categoryId) ||
    categoryId <= 0 ||
    typeof name !== "string" ||
    !name.trim() ||
    typeof description !== "string"
  ) {
    return res.status(400).json({
      message: "Invalid category information.",
    });
  }

  await mongo(async (db) => {
    const categories = db.collection("Categories");

    const category = await categories.findOne({
      categoryId: categoryId,
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found.",
      });
    }

    const existingCategory = await categories.findOne({
      name: name.trim(),
      _id: { $ne: category._id },
    });

    if (existingCategory) {
      return res.status(400).json({
        message: "Category name already exists.",
      });
    }

    const updatedCategory = {
      name: name.trim(),
      description: description.trim(),
      dateModified: new Date(),
    };

    const result = await categories.updateOne(
      { _id: category._id },
      { $set: updatedCategory }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      ...category,
      ...updatedCategory,
    });
  }, next);
});

module.exports = router;