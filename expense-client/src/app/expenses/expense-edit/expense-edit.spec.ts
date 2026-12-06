/**
 * Title: expense-edit.spec.ts
 * Author: Leslie Espino
 * Date: 12/03/2026
 * Sprint 2
 * Task: Update Expense
 * Description: Unit tests for loading, updating,
 * and validating existing expense information.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { ExpenseEdit } from './expense-edit';
import { Expense } from '../../services/expense';

describe('ExpenseEdit', () => {
  let component: ExpenseEdit;
  let fixture: ComponentFixture<ExpenseEdit>;

  const mockExpense = {
    _id: '650c1f1e1c9d440000a1b1c1',
    userId: 1000,
    categoryId: 1,
    amount: 25.00,
    description: 'Lunch expense',
    date: '2026-11-26T00:00:00.000Z'
  };

  const mockExpenseService = {
    getExpenseById: vi.fn(),
    updateExpense: vi.fn()
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    mockExpenseService.getExpenseById.mockReturnValue(
      of(mockExpense)
    );

    mockExpenseService.updateExpense.mockReturnValue(
      of({
        ...mockExpense,
        amount: 35.50,
        description: 'Updated lunch expense'
      })
    );

    await TestBed.configureTestingModule({
      imports: [ExpenseEdit],
      providers: [
        {
          provide: Expense,
          useValue: mockExpenseService
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({
                id: mockExpense._id
              })
            }
          }
        },
        {
          provide: Router,
          useValue: {
            navigate: vi.fn()
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ExpenseEdit);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  // Test 1: Load existing expense information.
  it('should load and populate the existing expense', () => {
    expect(mockExpenseService.getExpenseById)
      .toHaveBeenCalledWith(mockExpense._id);

    expect(component.expenseForm.getRawValue()).toEqual({
      userId: 1000,
      categoryId: 1,
      amount: 25.00,
      description: 'Lunch expense',
      date: '2026-11-26'
    });

    expect(component.expenseLoaded).toBe(true);
    expect(component.isLoading).toBe(false);
  });

  // Test 2: Successfully update an existing expense.
  it('should submit valid changes and display a success message', () => {
    component.expenseForm.patchValue({
      amount: 35.50,
      description: 'Updated lunch expense'
    });

    component.onSubmit();

    expect(mockExpenseService.updateExpense)
      .toHaveBeenCalledWith(mockExpense._id, {
        userId: 1000,
        categoryId: 1,
        amount: 35.50,
        description: 'Updated lunch expense',
        date: '2026-11-26'
      });

    expect(component.successMessage)
      .toBe('Expense updated successfully!');

    expect(component.isSubmitting).toBe(false);
  });

  // Test 3: Prevent submission of invalid expense information.
  it('should prevent submission when the form is invalid', () => {
    component.expenseForm.patchValue({
      description: '',
      amount: 0
    });

    component.onSubmit();

    expect(component.expenseForm.invalid).toBe(true);

    expect(mockExpenseService.updateExpense)
      .not.toHaveBeenCalled();

    expect(component.errorMessage)
      .toBe('Please complete all required fields.');
  });
});
