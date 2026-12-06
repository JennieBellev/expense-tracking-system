/**
 * Title: expense-search.spec.ts
 * Author: Jennifer Snyder
 * Date: 12/05/2026
 * Description: Unit tests for the ExpenseSearch component.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { ExpenseSearch } from './expense-search';
import { Expense } from '../../services/expense';

describe('ExpenseSearch', () => {
  let component: ExpenseSearch;
  let fixture: ComponentFixture<ExpenseSearch>;
  let mockExpenseService: { searchExpenses: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockExpenseService = {
      searchExpenses: vi.fn().mockReturnValue(of([])),
    };

    await TestBed.configureTestingModule({
      imports: [ExpenseSearch],
      providers: [{ provide: Expense, useValue: mockExpenseService }],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpenseSearch);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Unit Test 1: Component creates successfully - added by Jennie Snyder
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Unit Test 2: Displays matching expenses returned by the service - added by Jennie Snyder
  it('should search expenses and display matching results', () => {
    const mockResults = [
      {
        _id: '650c1f1e1c9d440000a1b1c7',
        userId: 1000,
        categoryId: 1,
        amount: 72.34,
        description: 'Weekly grocery shopping',
        date: '2026-11-21',
      },
    ];

    mockExpenseService.searchExpenses.mockReturnValue(of(mockResults));

    component.searchQuery = 'grocery';
    component.onSearch();
    fixture.detectChanges();

    expect(mockExpenseService.searchExpenses).toHaveBeenCalledWith('grocery', undefined);
    expect(component.expenses().length).toBe(1);
    expect(component.hasSearched()).toBe(true);

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Weekly grocery shopping');
  });

  // Unit Test 3: Handles API search errors gracefully - added by Jennie Snyder
  it('should display an error message when searching expenses fails', () => {
    mockExpenseService.searchExpenses.mockReturnValue(
      throwError(() => new Error('Database error'))
    );

    component.searchQuery = 'grocery';
    component.onSearch();
    fixture.detectChanges();

    expect(component.expenses()).toEqual([]);
    expect(component.errorMessage()).toBe('Unable to search expenses. Please try again.');

    const compiled = fixture.nativeElement as HTMLElement;
    const errorEl = compiled.querySelector('.error-message');
    expect(errorEl?.textContent).toContain('Unable to search expenses. Please try again.');
  });
});
