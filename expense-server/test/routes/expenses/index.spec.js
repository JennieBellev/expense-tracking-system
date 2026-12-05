/**
 * Title: index.spec.js
 * Author: Marcellino Modesto
 * Description: Test the Expense API endpoint.
 */

// Mock the MongoDB utility to isolate unit tests from the live database
jest.mock("../../../src/utils/mongo", () => ({
  mongo: jest.fn(),
}));

// Required Modules
const { mongo } = require("../../../src/utils/mongo");
const request = require("supertest");
const app = require("../../../src/app");

// Test the GET expense by ID API
describe("GET /api/expenses/:id", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return a 200 status and the requested expense", async () => {
    const expectedExpense = {
      _id: "650c1f1e1c9d440000a1b1c1",
      userId: 1000,
      categoryId: 1,
      amount: 4.5,
      description: "Coffee",
      date: "2026-11-18",
    };

    mongo.mockImplementation(async (operations, next) => {
      const db = {
        collection: jest.fn().mockReturnValue({
          findOne: jest.fn().mockResolvedValue(expectedExpense),
        }),
      };

      await operations(db);
    });

    const response = await request(app).get(
      `/api/expenses/${expectedExpense._id}`,
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expectedExpense);
  });

  it("should return a 404 status when the expense does not exist", async () => {
    mongo.mockImplementation(async (operations, next) => {
      const db = {
        collection: jest.fn().mockReturnValue({
          findOne: jest.fn().mockResolvedValue(null),
        }),
      };

      await operations(db);
    });

    const response = await request(app).get("/api/expenses/nonexistent123");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      message: "Expense not found",
    });
  });

  it("should return a 400 status when the expense ID is empty", async () => {
    const response = await request(app).get("/api/expenses/%20");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Invalid expense ID",
    });
  });
});

//Test the expense summary API
describe("GET /api/expenses/summary", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return a 200 status and expense summaries", async () => {
    const expectedSummary = [
      {
        total: 35,
        categoryId: 3,
        categoryName: "Entertainment",
      },
      {
        total: 72.34,
        categoryId: 1,
        categoryName: "Food",
      },
      {
        total: 85,
        categoryId: 2,
        categoryName: "Transportation",
      },
    ];

    mongo.mockImplementation(async (operations, next) => {
      //Mock the MongoDB collection
      const db = {
        collection: jest.fn().mockReturnValue({
          aggregate: jest.fn().mockReturnValue({
            toArray: jest.fn().mockResolvedValue(expectedSummary),
          }),
        }),
      };

      await operations(db);
    });

    const response = await request(app).get("/api/expenses/summary");

    expect(response.status).toBe(200);

    expect(response.body).toEqual(expectedSummary);
  });

  it("should return an empty array when no expenses exist", async () => {
    mongo.mockImplementation(async (operations, next) => {
      //Mock the MongoDB collection
      const db = {
        collection: jest.fn().mockReturnValue({
          aggregate: jest.fn().mockReturnValue({
            toArray: jest.fn().mockResolvedValue([]),
          }),
        }),
      };

      await operations(db);
    });

    const response = await request(app).get("/api/expenses/summary");

    expect(response.status).toBe(200);

    expect(response.body).toEqual([]);
  });

  it("should return a 500 status when the database query fails", async () => {
    mongo.mockImplementation(async (operations, next) => {
      const error = new Error("Database unavailable");
      next(error);
    });

    const response = await request(app).get("/api/expenses/summary");

    expect(response.status).toBe(500);

    expect(response.body).toEqual({
      message: "Database unavailable",
    });
  });
});

describe("DELETE /api/expenses/:id", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return a 200 status when an expense is deleted successfully", async () => {
    const expenseId = "650c1f1e1c9d440000a1b1c1";

    mongo.mockImplementation(async (operations, next) => {
      const db = {
        collection: jest.fn().mockReturnValue({
          deleteOne: jest.fn().mockResolvedValue({ deletedCount: 1 }),
        }),
      };
      await operations(db);
    });

    const response = await request(app).delete(`/api/expenses/${expenseId}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: expenseId,
      message: "Expense successfully deleted",
    });
  });

  it("should return a 404 status is the expense id is not found", async () => {
    const expenseId = "nonexistent123";

    mongo.mockImplementation(async (operations, next) => {
      const db = {
        collection: jest.fn().mockReturnValue({
          deleteOne: jest.fn().mockResolvedValue({ deletedCount: 0 }),
        }),
      };
      await operations(db);
    });

    const response = await request(app).delete(`/api/expenses/${expenseId}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      message: "Expense not found",
    });
  });

  it("should return a 500 status when the database query fails", async () => {
    mongo.mockImplementation(async (operations, next) => {
      const error = new Error("Database unavailable");
      next(error);
    });

    const response = await request(app).delete("/api/expenses/650c1f1e1c9d440000a1b1c1");

    expect(response.status).toBe(500);

    expect(response.body).toEqual({
      message: "Database unavailable",
    });
  });
});
