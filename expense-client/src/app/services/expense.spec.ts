/*
 * Expense Service Tests
 * Tests the Expense service's ability to communicate with the API,
 * retrieve expense summaries, retrieve individual expenses, and handle errors.
 */

import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { Expense } from './expense';
import { ExpenseSummary } from '../models/expense-summary';
import { Expense as ExpenseModel } from '../models/expense-model';

describe('Expense', () => {
  let service: Expense;
  let httpTestingController: HttpTestingController;

  // Expected expense summary records returned by the API
  const expectedSummary: ExpenseSummary[] = [
    { total: 35, categoryId: 3, categoryName: 'Entertainment' },
    { total: 72.34, categoryId: 1, categoryName: 'Food' },
    { total: 85, categoryId: 2, categoryName: 'Transportation' },
  ];

  // Example individual expense returned by the API
  const expectedExpense: ExpenseModel = {
    _id: '1',
    userId: 1,
    categoryId: 2,
    amount: 45.5,
    description: 'Groceries',
    date: '2026-11-27',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [Expense, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(Expense);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  // Verifies that no unexpected HTTP requests remain after each test
  afterEach(() => {
    httpTestingController.verify();
  });

  // Tests whether the service sends a GET request for expense summaries
  it('should retrieve expense summaries from the API', () => {
    service.getExpenseSummary().subscribe();

    const request = httpTestingController.expectOne('https://expense-tracking-system-group-two.onrender.com/api/expenses/summary');

    expect(request.request.method).toBe('GET');

    request.flush(expectedSummary);
  });

  // Tests whether the API response contains the expected summary records
  it('should return the expense summary data', () => {
    service.getExpenseSummary().subscribe((summary) => {
      expect(summary).toEqual(expectedSummary);
      expect(summary.length).toBe(3);
    });

    const request = httpTestingController.expectOne('https://expense-tracking-system-group-two.onrender.com/api/expenses/summary');

    request.flush(expectedSummary);
  });

  // Tests how the service handles a server error when retrieving summaries
  it('should handle an API error when retrieving summaries', () => {
    service.getExpenseSummary().subscribe({
      next: () => {
        throw new Error('Expected an HTTP error');
      },
      error: (error) => {
        expect(error.status).toBe(500);
      },
    });

    const request = httpTestingController.expectOne('https://expense-tracking-system-group-two.onrender.com/api/expenses/summary');

    request.flush({ message: 'Database unavailable' }, { status: 500, statusText: 'Server Error' });
  });

  // Tests whether the service sends a GET request for a specific expense
  it('should retrieve an expense by ID from the API', () => {
    service.getExpenseById('1').subscribe();

    const request = httpTestingController.expectOne('https://expense-tracking-system-group-two.onrender.com/api/expenses/1');

    expect(request.request.method).toBe('GET');

    request.flush(expectedExpense);
  });

  // Tests whether the service returns the correct individual expense
  it('should return the requested expense data', () => {
    service.getExpenseById('1').subscribe((expense) => {
      expect(expense).toEqual(expectedExpense);
      expect(expense.description).toBe('Groceries');
    });

    const request = httpTestingController.expectOne('https://expense-tracking-system-group-two.onrender.com/api/expenses/1');

    request.flush(expectedExpense);
  });

  // Tests how the service handles a 404 response for a missing expense
  it('should handle an API error when retrieving an expense', () => {
    service.getExpenseById('1').subscribe({
      next: () => {
        throw new Error('Expected an HTTP error');
      },
      error: (error) => {
        expect(error.status).toBe(404);
      },
    });

    const request = httpTestingController.expectOne('https://expense-tracking-system-group-two.onrender.com/api/expenses/1');

    request.flush({ message: "ID wasn't found" }, { status: 404, statusText: 'Not Found' });
  });

  // Tests whether the service sends a DELETE request for an expense
  it('should send a DELETE request for an expense by ID', () => {
    service.deleteExpense('1').subscribe();

    const request = httpTestingController.expectOne('https://expense-tracking-system-group-two.onrender.com/api/expenses/1');

    expect(request.request.method).toBe('DELETE');

    request.flush(null);
  });

  // Tests how the service handles a server error when deleting an expense
  it('should handle an API error when deleting an expense', () => {
    service.deleteExpense('1').subscribe({
      next: () => {
        throw new Error('Expected an HTTP error');
      },
      error: (error) => {
        expect(error.status).toBe(500);
      },
    });

    const request = httpTestingController.expectOne('https://expense-tracking-system-group-two.onrender.com/api/expenses/1');

    request.flush({ message: 'Database unavailable' }, { status: 500, statusText: 'Server Error' });
  });

  // Tests how the service handles a 404 response when deleting an expense
  it('should handle a 404 error when deleting an expense that does not exist', () => {
    service.deleteExpense('999').subscribe({
      next: () => {
        throw new Error('Expected an HTTP error');
      },
      error: (error) => {
        expect(error.status).toBe(404);
      },
    });

    const request = httpTestingController.expectOne('https://expense-tracking-system-group-two.onrender.com/api/expenses/999');

    request.flush({ message: 'Expense not found' }, { status: 404, statusText: 'Not Found' });
  });
});
