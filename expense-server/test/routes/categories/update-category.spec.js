/**
 * Title: update-category.spec.js
 * Author: Leslie Espino
 * Date: 12/13/2026
 * Description: Unit tests for the Update Category API.
 * Sprint 4 - Student A
 */

"use strict";

jest.mock("../../../src/utils/mongo", () => ({
  mongo: jest.fn(),
}));

const { mongo } = require("../../../src/utils/mongo");
const request = require("supertest");
const app = require("../../../src/app");

describe("PUT /api/categories/:id", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  const existingCategory = {
    _id: "650c1f1e1c9d440000a1b1c3",
    userId: 1000,
    categoryId: 4,
    name: "Education",
    description: "School supplies.",
    dateCreated: "2026-12-10T00:00:00.000Z",
    dateModified: "2026-12-10T00:00:00.000Z",
  };

  const updatedCategory = {
    name: "Education Expenses",
    description: "School supplies and tuition.",
  };

  // Unit Test 1: Successfully update a category.
  it("should return a 200 status and the updated category", async () => {
    const findOne = jest.fn()
      .mockResolvedValueOnce(existingCategory)
      .mockResolvedValueOnce(null);

    const updateOne = jest.fn().mockResolvedValue({
      matchedCount: 1,
      modifiedCount: 1,
    });

    mongo.mockImplementation(async (operations) => {
      const db = {
        collection: jest.fn().mockReturnValue({
          findOne,
          updateOne,
        }),
      };

      await operations(db);
    });

    const response = await request(app)
      .put("/api/categories/4")
      .send(updatedCategory);

    expect(response.status).toBe(200);

    expect(response.body).toMatchObject({
      ...updatedCategory,
      userId: 1000,
      categoryId: 4,
      dateCreated: existingCategory.dateCreated,
    });

    expect(updateOne).toHaveBeenCalledWith(
      { _id: existingCategory._id },
      {
        $set: {
          ...updatedCategory,
          dateModified: expect.any(Date),
        },
      }
    );
  });

  // Unit Test 2: Reject invalid category information.
  it("should return a 400 status for invalid category information", async () => {
    const response = await request(app)
      .put("/api/categories/4")
      .send({
        name: "",
        description: "School supplies.",
      });

    expect(response.status).toBe(400);

    expect(response.body).toEqual({
      message: "Invalid category information.",
    });

    expect(mongo).not.toHaveBeenCalled();
  });

  // Unit Test 3: Category does not exist.
  it("should return a 404 status when the category is not found", async () => {
    const findOne = jest.fn().mockResolvedValue(null);
    const updateOne = jest.fn();

    mongo.mockImplementation(async (operations) => {
      const db = {
        collection: jest.fn().mockReturnValue({
          findOne,
          updateOne,
        }),
      };

      await operations(db);
    });

    const response = await request(app)
      .put("/api/categories/999")
      .send(updatedCategory);

    expect(response.status).toBe(404);

    expect(response.body).toEqual({
      message: "Category not found.",
    });

    expect(updateOne).not.toHaveBeenCalled();
  });

  // Unit Test 4: Prevent duplicate category names.
  it("should return a 400 status when the category name already exists", async () => {
    const findOne = jest.fn()
      .mockResolvedValueOnce(existingCategory)
      .mockResolvedValueOnce({
        categoryId: 2,
        name: "Education Expenses",
      });

    const updateOne = jest.fn();

    mongo.mockImplementation(async (operations) => {
      const db = {
        collection: jest.fn().mockReturnValue({
          findOne,
          updateOne,
        }),
      };

      await operations(db);
    });

    const response = await request(app)
      .put("/api/categories/4")
      .send(updatedCategory);

    expect(response.status).toBe(400);

    expect(response.body).toEqual({
      message: "Category name already exists.",
    });

    expect(updateOne).not.toHaveBeenCalled();
  });
});
