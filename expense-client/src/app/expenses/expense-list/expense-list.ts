/**
 * Title: expense-list.ts
 * Author: Jennifer Snyder
 * Date: 11/28/2026
 * Description: Expense List Component that retrieves and displays all expenses.
 *
 * Modified by: Leslie Espino
 * Date: 12/03/2026
 * Sprint 2: Added change detection to refresh the expense list
 * after receiving the API response.
 */

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Expense as ExpenseModel } from '../../models/expense-model';
import { Expense as ExpenseService } from '../../services/expense';

@Component({
  selector: 'app-expense-list',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './expense-list.html',
  styleUrl: './expense-list.css',
})
export class ExpenseList implements OnInit {
  expenses: ExpenseModel[] = []; // Stores all retrieved expenses
  isLoading = true; // Tracks whether the API request is in progress
  errorMessage = ''; // Stores an error message if retrieval fails

  constructor(
    private expenseService: ExpenseService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadExpenses();
  }

  /**
   * Requests all expenses from ExpenseService and updates component state.
   */
  loadExpenses(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.expenseService.getExpenses().subscribe({
      next: (data) => {
        this.expenses = data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error retrieving expenses:', err);
        this.errorMessage = 'Unable to load expenses. Please try again later.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  /*
   * Sprint 2 - Student B (Marcellino Modesto)
   * Deletes an individual expense using its unique ID.
   */
  deleteExpense(id: string): void {
    if (confirm(`Are you sure you want to delete expense ${id}?`)) {
      this.expenseService.deleteExpense(id).subscribe({
        next: () => {
          this.loadExpenses();
        },
        error: (err) => {
          console.error('Error deleting expense:', err);
          this.errorMessage = 'Unable to delete expense. Please try again.';
        },
      });
    }
  }
}
