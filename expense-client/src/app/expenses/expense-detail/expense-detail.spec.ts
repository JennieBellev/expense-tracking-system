/*
 * Expense Detail Component Tests
 * Tests component creation, successful expense retrieval, and error handling.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { of, throwError } from 'rxjs';

import { ExpenseDetail } from './expense-detail';
import { Expense as ExpenseService } from '../../services/expense';

describe('ExpenseDetail', () => {
  let component: ExpenseDetail;
  let fixture: ComponentFixture<ExpenseDetail>;

  // Creates a mock service so tests do not need to contact the real API
  let expenseService: {
    getExpenseById: ReturnType<typeof vi.fn>;
  };

  // Example expense used to test the component's response handling
  const mockExpense = {
    _id: '1',
    userId: 1,
    categoryId: 2,
    amount: 45.5,
    description: 'Groceries',
    date: '2026-11-27',
  };

  beforeEach(async () => {
    expenseService = {
      getExpenseById: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ExpenseDetail],
      providers: [
        {
          provide: ExpenseService,
          useValue: expenseService,
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '1' }),
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpenseDetail);
    component = fixture.componentInstance;
  });

  // Tests whether Angular can create the expense detail component
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  // Tests whether the component retrieves and stores the requested expense
  it('should retrieve an expense by ID', () => {
    expenseService.getExpenseById.mockReturnValue(of(mockExpense));

    component.ngOnInit();

    expect(expenseService.getExpenseById).toHaveBeenCalledWith('1');
    expect(component.expense).toEqual(mockExpense);
    expect(component.isLoading).toBe(false);
  });

  // Tests whether the component displays an error when the API request fails
  it('should handle an API error', () => {
    expenseService.getExpenseById.mockReturnValue(
      throwError(() => new Error('Unable to retrieve expense')),
    );

    component.ngOnInit();

    expect(component.errorMessage).toBe('Unable to retrieve expense.');
    expect(component.isLoading).toBe(false);
  });
});