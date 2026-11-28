/**
 * Title: list-expenses.spec.js
 * Author: Jennifer Snyder
 * Date: 11/28/2026
 * Description: Unit tests for the GET /api/expenses endpoint.
 */

"use strict";

// Mock the MongoDB utility to isolate unit tests from the live database
jest.mock("../../../src/utils/mongo", () => ({
  mongo: jest.fn(),
}));

const { mongo } = require("../../../src/utils/mongo");
const request = require("supertest");
const app = require("../../../src/app");

describe("GET /api/expenses", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // Unit Test 1: Successfully retrieves a list of expenses
  it("should return a 200 status and a list of all expenses", async () => {
    const expectedExpenses = [
      {
        _id: "650c1f1e1c9d440000a1b1c1",
        userId: 1000,
        categoryId: 1,
        amount: 4.5,
        description: "Coffee",
        date: "2026-11-18",
      },
      {
        _id: "650c1f1e1c9d440000a1b1c2",
        userId: 1000,
        categoryId: 2,
        amount: 45.5,
        description: "Groceries",
        date: "2026-11-27",
      },
    ];

    mongo.mockImplementation(async (operations) => {
      const db = {
        collection: jest.fn().mockReturnValue({
          find: jest.fn().mockReturnValue({
            toArray: jest.fn().mockResolvedValue(expectedExpenses),
          }),
        }),
      };

      await operations(db);
    });

    const response = await request(app).get("/api/expenses");

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expectedExpenses);
  });

  // Unit Test 2: Successfully returns an empty array when no expenses exist
  it("should return a 200 status and an empty array when no expenses exist", async () => {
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

    const response = await request(app).get("/api/expenses");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  // Unit Test 3: Handles database errors gracefully
  it("should return a 500 status when the database query fails", async () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    mongo.mockImplementation(async () => {
      throw new Error("Database unavailable");
    });

    const response = await request(app).get("/api/expenses");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      message: "Database unavailable",
    });
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});