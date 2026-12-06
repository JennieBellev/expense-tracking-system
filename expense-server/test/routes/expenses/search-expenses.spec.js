/**
 * Title: search-expenses.spec.js
 * Author: Jennifer Snyder
 * Date: 12/05/2026
 * Description: Unit tests for the GET /api/expenses/search endpoint.
 */

"use strict";

const request = require("supertest");
const app = require("../../../src/app");
const { mongo } = require("../../../src/utils/mongo");

jest.mock("../../../src/utils/mongo");

describe("GET /api/expenses/search", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // Unit Test 1: Successfully returns matching expenses - added by Jennie Snyder
  it("should return a 200 status and matching expenses when searching by keyword", async () => {
    const mockMatches = [
      {
        _id: "650c1f1e1c9d440000a1b1c7",
        userId: 1000,
        categoryId: 1,
        amount: 72.34,
        description: "Weekly grocery shopping",
        date: "2026-11-21T10:00:00.000Z",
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

    const response = await request(app).get("/api/expenses/search?q=grocery");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBe(1);
    expect(response.body[0].description).toBe("Weekly grocery shopping");
    expect(findMock).toHaveBeenCalledWith({
      description: { $regex: "grocery", $options: "i" },
    });
  });

  // Unit Test 2: Returns empty array when no expenses match - added by Jennie Snyder
  it("should return a 200 status and an empty array when no expenses match", async () => {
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

    const response = await request(app).get("/api/expenses/search?q=nonexistent");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  // Unit Test 3: Handles database errors gracefully - added by Jennie Snyder
  it("should return a 500 status when a database error occurs", async () => {
    mongo.mockImplementation(async () => {
      throw new Error("Database connection failed");
    });

    const response = await request(app).get("/api/expenses/search?q=grocery");

    expect(response.status).toBe(500);
  });
});