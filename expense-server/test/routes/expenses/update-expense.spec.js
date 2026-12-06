/**
 * Title: update-expense.spec.js
 * Author: Leslie Espino
 * Date: 12/03/2026
 * Sprint 2
 * Description: Unit tests for the update expense API.
 */

'use strict';

// Mock MongoDB to avoid modifying the shared database.
jest.mock('../../../src/utils/mongo', () => ({
  mongo: jest.fn(),
}));

const { mongo } = require('../../../src/utils/mongo');
const { ObjectId } = require('mongodb');
const request = require('supertest');
const app = require('../../../src/app');

describe('PUT /api/expenses/:id', () => {
  const expenseId = '650c1f1e1c9d440000a1b1c1';

  const validExpense = {
    userId: 1000,
    categoryId: 1,
    amount: 35.50,
    description: 'Updated lunch expense',
    date: '2026-12-03'
  };

  afterEach(() => {
    jest.resetAllMocks();
  });

  // Test 1: Successfully update an existing expense.
  it('should return 200 when an expense is updated', async () => {
    const existingExpense = {
      _id: new ObjectId(expenseId),
      userId: 1000,
      categoryId: 1,
      amount: 25.50,
      description: 'Lunch',
      date: new Date('2026-11-26'),
      dateCreated: new Date('2026-11-26'),
      dateModified: new Date('2026-11-26')
    };

    const findExpense = jest.fn()
      .mockResolvedValue(existingExpense);

    const updateOne = jest.fn().mockResolvedValue({
      matchedCount: 1,
      modifiedCount: 1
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

        return {
          findOne: findExpense,
          updateOne
        };
      })
    };

    mongo.mockImplementation(async (operations) => {
      await operations(db);
    });

    const response = await request(app)
      .put(`/api/expenses/${expenseId}`)
      .send(validExpense);

    expect(response.status).toBe(200);
    expect(response.body._id).toBe(expenseId);
    expect(response.body.amount).toBe(35.50);
    expect(response.body.description).toBe(
      'Updated lunch expense'
    );

    // Verify that the required timestamps are updated.
    expect(response.body.dateCreated).not.toBe(
      existingExpense.dateCreated.toISOString()
    );

    expect(response.body.dateModified).not.toBe(
      existingExpense.dateModified.toISOString()
    );

    expect(response.body.dateCreated).toBe(
      response.body.dateModified
    );

    expect(findExpense).toHaveBeenCalledWith({
      _id: {
        $in: [expenseId, new ObjectId(expenseId)]
      }
    });

    expect(updateOne).toHaveBeenCalledWith(
      {
        _id: existingExpense._id,
        userId: 1000
      },
      {
        $set: {
          categoryId: 1,
          amount: 35.50,
          description: 'Updated lunch expense',
          date: new Date('2026-12-03'),
          dateCreated: expect.any(Date),
          dateModified: expect.any(Date)
        }
      }
    );
  });

  // Test 2: Reject invalid expense information.
  it('should return 400 when the expense amount is invalid', async () => {
    const response = await request(app)
      .put(`/api/expenses/${expenseId}`)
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

  // Test 3: Reject an expense that does not exist.
  it('should return 404 when the expense does not exist', async () => {
    const findExpense = jest.fn().mockResolvedValue(null);
    const updateOne = jest.fn();

    const db = {
      collection: jest.fn().mockReturnValue({
        findOne: findExpense,
        updateOne
      })
    };

    mongo.mockImplementation(async (operations) => {
      await operations(db);
    });

    const response = await request(app)
      .put(`/api/expenses/${expenseId}`)
      .send(validExpense);

    expect(response.status).toBe(404);
    expect(response.body.message).toBe(
      'Expense not found.'
    );

    expect(updateOne).not.toHaveBeenCalled();
  });
});