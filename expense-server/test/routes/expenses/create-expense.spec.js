/**
 * Title: create-expense.spec.js
 * Author: Leslie Espino
 * Date: 11/26/2026
 * Sprint 1 
 * Description: Unit tests for the create expense API.
 */

'use strict';

// Mock MongoDB to avoid modifying the shared database.
jest.mock('../../../src/utils/mongo', () => ({
  mongo: jest.fn(),
}));

const { mongo } = require('../../../src/utils/mongo');
const request = require('supertest');
const app = require('../../../src/app');

describe('POST /api/expenses', () => {
  const validExpense = {
    userId: 1000,
    categoryId: 1,
    amount: 25.50,
    description: 'Lunch',
    date: '2026-11-26'
  };

  afterEach(() => {
    jest.resetAllMocks();
  });

  // Test 1: Successfully create an expense.
  it('should return 201 when an expense is created', async () => {
    const insertOne = jest.fn().mockResolvedValue({
      insertedId: 'test-expense-id'
    });

    const db = {
      collection: jest.fn((name) => {
        if (name === 'Users') {
          return {
            findOne: jest.fn().mockResolvedValue({
              userId: 1000
            })
          };
        }

        if (name === 'Categories') {
          return {
            findOne: jest.fn().mockResolvedValue({
              categoryId: 1,
              userId: 1000
            })
          };
        }

        return { insertOne };
      })
    };

    mongo.mockImplementation(async (operations) => {
      await operations(db);
    });

    const response = await request(app)
      .post('/api/expenses')
      .send(validExpense);

    expect(response.status).toBe(201);
    expect(response.body._id).toBe('test-expense-id');
    expect(response.body.amount).toBe(25.50);
    expect(response.body.description).toBe('Lunch');

    expect(insertOne).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 1000,
        categoryId: 1,
        amount: 25.50,
        description: 'Lunch',
        date: expect.any(Date),
        dateCreated: expect.any(Date),
        dateModified: expect.any(Date)
      })
    );
  });

  // Test 2: Reject invalid expense information.
  it('should return 400 when the expense amount is invalid', async () => {
    const response = await request(app)
      .post('/api/expenses')
      .send({
        ...validExpense,
        amount: -10
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      'Valid expense information is required.'
    );

    expect(mongo).not.toHaveBeenCalled();
  });

  // Test 3: Reject a category not assigned to the user.
  it('should return 400 when the category is invalid for the user', async () => {
    const insertOne = jest.fn();
    const findCategory = jest.fn().mockResolvedValue(null);

    const db = {
      collection: jest.fn((name) => {
        if (name === 'Users') {
          return {
            findOne: jest.fn().mockResolvedValue({
              userId: 1000
            })
          };
        }

        if (name === 'Categories') {
          return {
            findOne: findCategory
          };
        }

        return { insertOne };
      })
    };

    mongo.mockImplementation(async (operations) => {
      await operations(db);
    });

    const response = await request(app)
      .post('/api/expenses')
      .send(validExpense);

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      'Invalid category for this user.'
    );

    expect(findCategory).toHaveBeenCalledWith({
      categoryId: 1,
      userId: 1000
    });

    expect(insertOne).not.toHaveBeenCalled();
  });
});