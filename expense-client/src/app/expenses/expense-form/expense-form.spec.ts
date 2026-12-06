/**
 * Title: expense-form.spec.ts
 * Author: Leslie Espino
 * Date: 11/26/2026
 * Sprint 1
 * Task: Create Expense
 * Description: Tests expense form validation,
 * successful submission, and error handling.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { ExpenseForm } from './expense-form';
import { Expense } from '../../services/expense';

describe('ExpenseForm', () => {
  let component: ExpenseForm;
  let fixture: ComponentFixture<ExpenseForm>;

  const mockExpenseService = {
    createExpense: vi.fn()
  };

  const validExpense = {
    userId: 1000,
    description: 'Lunch',
    amount: 25.50,
    date: '2026-11-26',
    categoryId: 1
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [ExpenseForm],
      providers: [
        provideRouter([]),
        {
          provide: Expense,
          useValue: mockExpenseService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ExpenseForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Test 1: Prevent submission of an invalid form.
  it('should prevent submission when required fields are missing', () => {
    component.onSubmit();

    expect(component.expenseForm.invalid).toBe(true);

    expect(mockExpenseService.createExpense)
      .not.toHaveBeenCalled();

    expect(component.errorMessage).toBe(
      'Please complete all required fields.'
    );
  });

  // Test 2: Successfully submit a valid expense.
  it('should create an expense and display a success message', () => {
    mockExpenseService.createExpense.mockReturnValue(
      of({
        ...validExpense,
        _id: 'test-expense-id',
        dateCreated: '2026-11-26',
        dateModified: '2026-11-26'
      })
    );

    component.expenseForm.setValue(validExpense);

    component.onSubmit();
    fixture.detectChanges();

    expect(mockExpenseService.createExpense)
      .toHaveBeenCalledWith(validExpense);

    expect(component.successMessage).toBe(
      'Expense created successfully!'
    );

    expect(
      fixture.nativeElement.querySelector('.success-message')
        .textContent
    ).toContain('Expense created successfully!');

    expect(component.isSubmitting).toBe(false);
    expect(component.expenseForm.invalid).toBe(true);
  });

  // Test 3: Handle an unsuccessful API request.
  it('should display an error message when expense creation fails', () => {
    mockExpenseService.createExpense.mockReturnValue(
      throwError(() => ({
        error: {
          message: 'Unable to create expense.'
        }
      }))
    );

    component.expenseForm.setValue(validExpense);

    component.onSubmit();
    fixture.detectChanges();

    expect(mockExpenseService.createExpense)
      .toHaveBeenCalledWith(validExpense);

    expect(component.errorMessage).toBe(
      'Unable to create expense.'
    );

    expect(
      fixture.nativeElement.querySelector('.error-message')
        .textContent
    ).toContain('Unable to create expense.');

    expect(component.isSubmitting).toBe(false);
  });
});
