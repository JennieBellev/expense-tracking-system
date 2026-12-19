/**
- Title: expense-search.ts
- Author: Jennifer Snyder
- Date: 12/05/2026
- Description: Component for searching expenses by description keyword and/or category name or ID.
 */

import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Expense } from '../../services/expense';
import { Expense as ExpenseModel } from '../../models/expense-model';

interface CategoryOption {
  categoryId: number;
  name: string;
}

@Component({
  selector: 'app-expense-search',
  imports: [CommonModule, FormsModule],
  templateUrl: './expense-search.html',
  styleUrl: './expense-search.css',
})
export class ExpenseSearch implements OnInit {
  // Form inputs bound to the search bar - added by Jennie Snyder
  searchQuery = '';
  categoryIdInput = '';

  // Reactive UI state using Angular signals - added by Jennie Snyder
  expenses = signal<ExpenseModel[]>([]);
  categories = signal<CategoryOption[]>([]);
  isLoading = signal(false);
  hasSearched = signal(false);
  errorMessage = signal('');

  private http = inject(HttpClient, { optional: true });

  constructor(private expenseService: Expense) {}

  ngOnInit(): void {
    this.http?.get<CategoryOption[]>('https://expense-tracking-system-group-two.onrender.com/api/categories').subscribe({
      next: (data) => this.categories.set(data),
      error: () => {},
    });
  }

  onSearch(): void {
    this.errorMessage.set('');
    this.isLoading.set(true);

    const trimmedCategory = this.categoryIdInput.trim();
    let parsedCategoryId: number | undefined;

    if (trimmedCategory !== '') {
      const asNumber = Number(trimmedCategory);
      if (Number.isInteger(asNumber)) {
        parsedCategoryId = asNumber;
      } else {
        const match = this.categories().find((c) =>
          c.name.toLowerCase().includes(trimmedCategory.toLowerCase())
        );
        if (match) {
          parsedCategoryId = match.categoryId;
        } else {
          this.isLoading.set(false);
          this.errorMessage.set('No matching category found. Enter a category name or ID.');
          return;
        }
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

  getCategoryName(categoryId: number): string {
    return this.categories().find((c) => c.categoryId === categoryId)?.name ?? `Category ${categoryId}`;
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.categoryIdInput = '';
    this.expenses.set([]);
    this.hasSearched.set(false);
    this.errorMessage.set('');
  }
}
