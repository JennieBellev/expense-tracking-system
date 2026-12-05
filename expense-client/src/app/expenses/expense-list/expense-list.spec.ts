/**
 * Title: expense-list.spec.ts
 * Author: Jennifer Snyder
 * Date: 11/28/2026
 * Description: Unit tests for ExpenseList component (creation, list display, and error handling).
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { of, throwError } from 'rxjs';

import { ExpenseList } from './expense-list';
import { Expense as ExpenseService } from '../../services/expense';

describe('ExpenseList', () => {
  let component: ExpenseList;
  let fixture: ComponentFixture<ExpenseList>;

  let expenseService: {
    getExpenses: ReturnType<typeof vi.fn>;
    deleteExpense: ReturnType<typeof vi.fn>;
  };

  const mockExpenses = [
    {
      _id: '1',
      userId: 1000,
      categoryId: 1,
      amount: 4.5,
      description: 'Coffee',
      date: '2026-11-18',
    },
    {
      _id: '2',
      userId: 1000,
      categoryId: 2,
      amount: 45.5,
      description: 'Groceries',
      date: '2026-11-27',
    },
  ];

  beforeEach(async () => {
    expenseService = {
      getExpenses: vi.fn().mockReturnValue(of([])),
      deleteExpense: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ExpenseList],
      providers: [
        provideRouter([]),
        {
          provide: ExpenseService,
          useValue: expenseService,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpenseList);
    component = fixture.componentInstance;
  });

  // Unit Test 1: Component initializes properly
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  // Unit Test 2: Retrieves and displays all expenses
  it('should retrieve and display all expenses', () => {
    expenseService.getExpenses.mockReturnValue(of(mockExpenses));

    fixture.detectChanges();

    expect(expenseService.getExpenses).toHaveBeenCalled();
    expect(component.expenses).toEqual(mockExpenses);
    expect(component.isLoading).toBe(false);

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Coffee');
    expect(compiled.textContent).toContain('Groceries');
  });

  // Unit Test 3: Handles an API error cleanly
  it('should display an error message when retrieving expenses fails', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expenseService.getExpenses.mockReturnValue(
      throwError(() => new Error('Unable to load expenses')),
    );

    fixture.detectChanges();

    expect(component.errorMessage).toBe('Unable to load expenses. Please try again later.');
    expect(component.isLoading).toBe(false);
    expect(consoleSpy).toHaveBeenCalled();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.error-message')?.textContent).toContain(
      'Unable to load expenses',
    );

    consoleSpy.mockRestore();
  });

  // Unit Test 4: Successfully deletes an expense and reloads the list
  it('should delete an expense and reload the expense list', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    
    expenseService.deleteExpense.mockReturnValue(of({}));
    expenseService.getExpenses.mockReturnValue(of(mockExpenses));

    component.deleteExpense('1');

    expect(expenseService.deleteExpense).toHaveBeenCalledWith('1');
    expect(expenseService.getExpenses).toHaveBeenCalled();
    expect(component.expenses).toEqual(mockExpenses);
  });

  // Unit Test 5: Does not delete an expense when the user cancels
  it('should not delete an expense when confirmation is cancelled', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    component.deleteExpense('1');

    expect(confirmSpy).toHaveBeenCalled();
    expect(expenseService.deleteExpense).not.toHaveBeenCalled();

    confirmSpy.mockRestore();
  });

  // Unit Test 6: Displays an error when deleting an expense fails
  it('should display an error message when deleting an expense fails', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    expenseService.deleteExpense.mockReturnValue(
      throwError(() => new Error('Database unavailable')),
    );

    component.deleteExpense('1');

    expect(expenseService.deleteExpense).toHaveBeenCalledWith('1');
    expect(component.errorMessage).toBe('Unable to delete expense. Please try again.');
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
    vi.restoreAllMocks();
  });
});
