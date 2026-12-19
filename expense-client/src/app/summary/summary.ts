import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { Expense as ExpenseService } from '../services/expense';
import { Category as CategoryService } from '../services/category';
import { Expense as ExpenseModel } from '../models/expense-model';
// Shape for each overview card on the summary page
interface SummaryMetric {
  label: string;
  value: string;
  detail: string;
}

/**
 * Summary component: renders a snapshot of the user's tracked expenses, including total amount, number of logged expenses, and active categories. Each metric is displayed in a card format for easy readability.
 */
@Component({
  selector: 'app-summary',
  imports: [RouterLink],
  templateUrl: './summary.html',
  styleUrl: './summary.css',
})
export class Summary implements OnInit {
  metrics: SummaryMetric[] = [
    {
      label: 'Total Tracked',
      value: '$0.00',
      detail: 'Across current recorded expenses',
    },
    {
      label: 'Logged Expenses',
      value: '0',
      detail: 'Total recorded expenses',
    },
    {
      label: 'Active Categories',
      value: '0',
      detail: 'Currently available categories',
    },
  ];

  constructor(
    private expenseService: ExpenseService,
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadSummary();
  }

  loadSummary(): void {
    forkJoin({
      expenses: this.expenseService.getExpenses(),
      categories: this.categoryService.getCategories(),
    }).subscribe({
      next: ({ expenses, categories }) => {
        console.log('Expenses received:', expenses);
        console.log('Categories received:', categories);
        // Calculate the total amount of all expenses.
        const total = expenses.reduce(
          (sum: number, expense: ExpenseModel) => sum + expense.amount,
          0,
        );

        // Count the number of expense records.
        const expenseCount = expenses.length;

        // Count the number of categories.
        const categoryCount = categories.length;

        // Update the summary cards.
        this.metrics = [
          {
            label: 'Total Tracked',
            value: total.toLocaleString('en-US', {
              style: 'currency',
              currency: 'USD',
            }),
            detail: 'Across current recorded expenses',
          },
          {
            label: 'Logged Expenses',
            value: expenseCount.toString(),
            detail: 'Total recorded expenses',
          },
          {
            label: 'Active Categories',
            value: categoryCount.toString(),
            detail: 'Currently available categories',
          },
        ];
        console.log('Updated metrics:', this.metrics);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading expense summary:', error);
      },
    });
  }
}
