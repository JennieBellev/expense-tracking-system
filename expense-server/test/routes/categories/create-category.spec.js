/**
 * Title: create-category.spec.js
 * Author: Leslie Espino
 * Date: 12/10/2026
 * Description: Unit tests for the Create Category API.
 * Sprint 3 - Student A
 */

"use strict";

// Mock the MongoDB utility to isolate the tests from the database.
jest.mock("../../../src/utils/mongo", () => ({
  mongo: jest.fn(),
}));

const { mongo } = require("../../../src/utils/mongo");
const request = require("supertest");
const app = require("../../../src/app");

describe("POST /api/categories", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  const newCategory = {
    userId: 1000,
    categoryId: 10,
    name: "Education",
    description: "School supplies and educational expenses.",
  };

  // Unit Test 1: Successfully create a category.
  it("should return a 201 status and the created category", async () => {
    const insertedId = "650c1f1e1c9d440000a1b1c3";

    const insertOne = jest.fn().mockResolvedValue({
      insertedId: insertedId,
    });

    const findUser = jest.fn().mockResolvedValue({
      userId: 1000,
    });

    const findCategory = jest.fn().mockResolvedValue(null);

    mongo.mockImplementation(async (operations) => {
      const db = {
        collection: jest.fn((name) => {
          if (name === "Users") {
            return {
              findOne: findUser,
            };
          }

          if (name === "Categories") {
            return {
              findOne: findCategory,
              insertOne: insertOne,
            };
          }
        }),
      };

      await operations(db);
    });

    const response = await request(app)
      .post("/api/categories")
      .send(newCategory);

    expect(response.status).toBe(201);

    expect(response.body).toMatchObject({
      ...newCategory,
      _id: insertedId,
      dateCreated: expect.any(String),
      dateModified: expect.any(String),
    });

    expect(findUser).toHaveBeenCalledWith({
      userId: 1000,
    });

    expect(insertOne).toHaveBeenCalledWith({
      ...newCategory,
      dateCreated: expect.any(Date),
      dateModified: expect.any(Date),
    });
  });

  // Unit Test 2: Reject invalid category information.
  it("should return a 400 status when the category name is missing", async () => {
    const response = await request(app)
      .post("/api/categories")
      .send({
        ...newCategory,
        name: "",
      });

    expect(response.status).toBe(400);

    expect(response.body).toEqual({
      message: "Invalid category information.",
    });

    expect(mongo).not.toHaveBeenCalled();
  });

  // Unit Test 3: Reject a category assigned to a nonexistent user.
  it("should return a 400 status when the user does not exist", async () => {
    const insertOne = jest.fn();

    mongo.mockImplementation(async (operations) => {
      const db = {
        collection: jest.fn((name) => {
          if (name === "Users") {
            return {
              findOne: jest.fn().mockResolvedValue(null),
            };
          }

          if (name === "Categories") {
            return {
              insertOne: insertOne,
            };
          }
        }),
      };

      await operations(db);
    });

    const response = await request(app)
      .post("/api/categories")
      .send({
        ...newCategory,
        userId: 9999,
      });

    expect(response.status).toBe(400);

    expect(response.body).toEqual({
      message: "Invalid user ID.",
    });

    expect(insertOne).not.toHaveBeenCalled();
  });
});