/**
 * Title: search-categories.spec.js
 * Author: Jennifer Snyder
 * Date: 12/09/2026
 * Description: Unit tests for the GET /api/categories/search endpoint.
 */

"use strict";

const request = require("supertest");
const app = require("../../../src/app");
const { mongo } = require("../../../src/utils/mongo");

jest.mock("../../../src/utils/mongo");

describe("GET /api/categories/search", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // Unit Test 1: Successfully returns matching categories - added by Jennie Snyder
  it("should return a 200 status and matching categories when searching by keyword", async () => {
    const mockMatches = [
      {
        _id: "650c1f1e1c9d440000a1b1c1",
        categoryId: 1,
        name: "Food",
        description: "Meals and groceries",
      },
    ];

    const toArrayMock = jest.fn().mockResolvedValue(mockMatches);
    const findMock = jest.fn().mockReturnValue({ toArray: toArrayMock });

    mongo.mockImplementation(async (callback) => {
      const mockDb = {
        collection: jest.fn().mockReturnValue({
          find: findMock,
        }),
      };
      await callback(mockDb);
    });

    const response = await request(app).get("/api/categories/search?q=Food");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBe(1);
    expect(response.body[0].name).toBe("Food");
    expect(findMock).toHaveBeenCalledWith({
      $or: [
        { name: { $regex: "Food", $options: "i" } },
        { description: { $regex: "Food", $options: "i" } },
      ],
    });
  });

  // Unit Test 2: Returns empty array when no categories match - added by Jennie Snyder
  it("should return a 200 status and an empty array when no categories match", async () => {
    mongo.mockImplementation(async (callback) => {
      const mockDb = {
        collection: () => ({
          find: () => ({
            toArray: jest.fn().mockResolvedValue([]),
          }),
        }),
      };
      await callback(mockDb);
    });

    const response = await request(app).get(
      "/api/categories/search?q=nonexistent",
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  // Unit Test 3: Handles database errors gracefully - added by Jennie Snyder
  it("should return a 500 status when a database error occurs", async () => {
    mongo.mockImplementation(async () => {
      throw new Error("Database connection failed");
    });

    const response = await request(app).get("/api/categories/search?q=Food");

    expect(response.status).toBe(500);
  });
});