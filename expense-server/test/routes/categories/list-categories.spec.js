/**
- Title: list-categories.spec.js
- Author: Jennifer Snyder
- Date: 12/09/2026
- Description: Unit tests for the GET /api/categories endpoint.
 */

"'use strict'";

// " Mock the MongoDB utility to isolate the tests from the database.
jest.mock("../../../src/utils/mongo", () => ({
  mongo: jest.fn(),
}));

const { mongo } = require("../../../src/utils/mongo");
const request = require("supertest");
const app = require("../../../src/app");

describe("GET /api/categories", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // Unit Test 1: Successful retrieval a list of categories
    it("should return a 200 status and a list of categories", async () => {
        const expectedCategories = [
            {
                _id: "650c1f1e1c9d440000a1b1c1",
                userId: 1000,
                categoryId: 1,
                name: "Food",
                description: "Expenses related to food and dining.",
                dateCreated: "2021-01-01T00:00:00.000Z",
                dateModified: "2021-01-01T00:00:00.000Z",
            },
            {
                _id: "650c1f1e1c9d440000a1b1c2",
                userId: 1000,
                categoryId: 2,
                name: "Transportation",
                description: "Expenses related to transportation and travel.",
                dateCreated: "2021-01-01T00:00:00.000Z",
                dateModified: "2021-01-01T00:00:00.000Z",
            },
        ];

        mongo.mockImplementation(async (operations) => {
            const db = {
                collection: jest.fn().mockReturnValue({
                    find: jest.fn().mockReturnValue({
                        toArray: jest.fn().mockResolvedValue(expectedCategories),
                    }),
        }),
      };

      await operations(db);
    });

    const response = await request(app).get("/api/categories");

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expectedCategories);
  });

// Unit Test 2: Successful returns an empty list when no categories exist
it("should return a 200 status and an empty array when no categories exist", async () => {
    mongo.mockImplementation(async (operations) => {
      const db = {
        collection: jest.fn().mockReturnValue({
          find: jest.fn().mockReturnValue({
            toArray: jest.fn().mockResolvedValue([]),
          }),
        }),
      };

      await operations(db);
    });

    const response = await request(app).get("/api/categories");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  // Unit Test 3: Handle database errors gracefully
    it("should return a 500 status and an error message when a database error occurs", async () => {
        const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

        mongo.mockImplementation(async () => {
            throw new Error("Database connection failed");
        });

        const response = await request(app).get("/api/categories");

        expect(response.status).toBe(500);
        expect(response.body).toEqual({
            message: "Database connection failed",
        });
        expect(consoleSpy).toHaveBeenCalled();

        consoleSpy.mockRestore();
  });
});