/**
 * Title: expense-search.ts
 * Author: Jennifer Snyder
 * Date: 12/05/2026
 * Description: Component for searching expenses by description keyword and/or category ID.
 */

import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Expense } from '../../services/expense';
import { Expense as ExpenseModel } from '../../models/expense-model';

@Component({
  selector: 'app-expense-search',
  imports: [CommonModule, FormsModule],
  templateUrl: './expense-search.html',
  styleUrl: './expense-search.css',
})
export class ExpenseSearch {
  // Form inputs bound to the search bar - added by Jennie Snyder
  searchQuery = '';
  categoryIdInput = '';

  // Reactive UI state using Angular signals - added by Jennie Snyder
  expenses = signal<ExpenseModel[]>([]);
  isLoading = signal(false);
  hasSearched = signal(false);
  errorMessage = signal('');

  constructor(private expenseService: Expense) {}

  onSearch(): void {
    this.errorMessage.set('');
    this.isLoading.set(true);

    const trimmedCategory = this.categoryIdInput.trim();
    let parsedCategoryId: number | undefined;

    if (trimmedCategory !== '') {
      parsedCategoryId = Number(trimmedCategory);
      if (!Number.isInteger(parsedCategoryId)) {
        this.isLoading.set(false);
        this.errorMessage.set('Category ID must be a whole number.');
        return;
      }
    }

    this.expenseService.searchExpenses(this.searchQuery, parsedCategoryId).subscribe({
      next: (results) => {
        this.expenses.set(results);
        this.hasSearched.set(true);
        this.isLoading.set(false);
      },
      error: () => {
        this.expenses.set([]);
        this.hasSearched.set(true);
        this.isLoading.set(false);
        this.errorMessage.set('Unable to search expenses. Please try again.');
      },
    });
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.categoryIdInput = '';
    this.expenses.set([]);
    this.hasSearched.set(false);
    this.errorMessage.set('');
  }
}
