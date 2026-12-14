/*
 * Expense Detail Component
 * Retrieves and displays information about an individual expense.
 * The expense ID is obtained from the current route parameters.
 */

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';

import { Expense as ExpenseModel } from '../../models/expense-model';
import { Expense as ExpenseService } from '../../services/expense';

@Component({
  selector: 'app-expense-detail',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './expense-detail.html',
  styleUrl: './expense-detail.css',
})
export class ExpenseDetail implements OnInit {
  expense: ExpenseModel | null = null; // Stores the retrieved expense
  isLoading = true; // Tracks whether the API request is running
  errorMessage = ''; // Stores an error message if retrieval fails

  constructor(
    private route: ActivatedRoute,
    private expenseService: ExpenseService,
    private cdr: ChangeDetectorRef,
  ) {}

  /*
   * Retrieves the expense ID from the URL and requests the corresponding record.
   * Updates the component state depending on whether the request succeeds or fails.
   */
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    // Stop the request if the URL does not contain an expense ID
    if (!id) {
      this.errorMessage = 'Expense ID was not provided.';
      this.isLoading = false;
      return;
    }

    // Request the individual expense from the backend
    this.expenseService.getExpenseById(id).subscribe({
      next: (expense) => {
        this.expense = expense;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Unable to retrieve expense.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
