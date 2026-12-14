/**
 * Title: read-category.spec.ts
 * Author: Marcellino Modesto
 * Description: Test the GET /api/categories/:id.
 */

// Mock the MongoDB utility to isolate unit tests from the live database
jest.mock("../../../src/utils/mongo", () => ({
  mongo: jest.fn(),
}));

const { mongo } = require("../../../src/utils/mongo");
const request = require("supertest");
const app = require("../../../src/app");

describe("GET /api/categories/:id.", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return a category when a valid ID is provided", async () => {
    const expectedCategory = {
      _id: "650c1f1e1c9d440000a1b1c1",
      categoryId: 1,
      name: "Food",
    };

    mongo.mockImplementation(async (operations, next) => {
      const db = {
        collection: jest.fn().mockReturnValue({
          findOne: jest.fn().mockResolvedValue(expectedCategory),
        }),
      };

      await operations(db);
    });

    const response = await request(app).get(
      `/api/categories/${expectedCategory.categoryId}`,
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expectedCategory);
  });

  it("should return a 404 status when the category does not exist", async () => {
    mongo.mockImplementation(async (operations, next) => {
      const db = {
        collection: jest.fn().mockReturnValue({
          findOne: jest.fn().mockResolvedValue(null),
        }),
      };

      await operations(db);
    });

    const response = await request(app).get("/api/categories/999");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      message: "Category not found",
    });
  });

  it("should return a 400 status when the category ID is empty", async () => {
    const response = await request(app).get("/api/categories/%20");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Invalid category ID",
    });
  });
});

describe("DELETE /api/categories/:id", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return a 200 status when a category is deleted successfully", async () => {
    const categoryId = "650c1f1e1c9d440000a1b1c1";

    mongo.mockImplementation(async (operations, next) => {
      const db = {
        collection: jest.fn().mockReturnValue({
          deleteOne: jest.fn().mockResolvedValue({ deletedCount: 1 }),
        }),
      };
      await operations(db);
    });

    const response = await request(app).delete(`/api/categories/${categoryId}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: categoryId,
      message: "Category successfully deleted",
    });
  });

  it("should return a 404 status is the category id is not found", async () => {
    const categoryId = "nonexistent123";

    mongo.mockImplementation(async (operations, next) => {
      const db = {
        collection: jest.fn().mockReturnValue({
          deleteOne: jest.fn().mockResolvedValue({ deletedCount: 0 }),
        }),
      };
      await operations(db);
    });

    const response = await request(app).delete(`/api/categories/${categoryId}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      message: "Category not found",
    });
  });

  it("should return a 500 status when the database query fails", async () => {
    mongo.mockImplementation(async (operations, next) => {
      const error = new Error("Database unavailable");
      next(error);
    });

    const response = await request(app).delete(
      "/api/categories/650c1f1e1c9d440000a1b1c1",
    );

    expect(response.status).toBe(500);

    expect(response.body).toEqual({
      message: "Database unavailable",
    });
  });
});
