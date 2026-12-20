import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { Expense as ExpenseService } from '../services/expense';
import { Category as CategoryService } from '../services/category';

interface RecentExpensePreview {
  title: string;
  date: string;
  amount: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-welcome',
  imports: [RouterLink],
  templateUrl: './welcome.html',
  styleUrl: './welcome.css',
})
export class Welcome implements OnInit {
  totalExpenses = '$0.00';
  monthlyExpenses = '$0.00';
  activeCategories = 0;
  recentExpenses: RecentExpensePreview[] = [];

  constructor(
    private expenseService: ExpenseService,
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  /*
   * Modified by: Leslie Espino
   * Date: 12/20/2026
   * Replaces hardcoded welcome page data with live API data.
   */
  ngOnInit(): void {
    forkJoin({
      expenses: this.expenseService.getExpenses(),
      categories: this.categoryService.getCategories(),
    }).subscribe({
      next: ({ expenses, categories }) => {
        const now = new Date();

        const total = expenses.reduce(
          (sum, expense) => sum + expense.amount, 0
        );

        const monthlyTotal = expenses
          .filter((expense) => {
            const date = new Date(expense.date);
            return (
              date.getMonth() === now.getMonth() &&
              date.getFullYear() === now.getFullYear()
            );
          })
          .reduce((sum, expense) => sum + expense.amount, 0);

        this.totalExpenses = total.toLocaleString('en-US', {
          style: 'currency',
          currency: 'USD',
        });

        this.monthlyExpenses = monthlyTotal.toLocaleString('en-US', {
          style: 'currency',
          currency: 'USD',
        });

        this.activeCategories = categories.length;

        this.recentExpenses = [...expenses]
          .sort(
            (a, b) =>
              new Date(b.date).getTime() -
              new Date(a.date).getTime()
          )
          .slice(0, 2)
          .map((expense) => {
            const category = categories.find(
              (item) => item.categoryId === expense.categoryId &&
                item.userId === expense.userId
            );

            const name = category?.name.toLowerCase() || '';

            return {
              title: expense.description,
              date: new Date(expense.date).toLocaleDateString('en-US', {
                month: '2-digit',
                day: '2-digit',
                year: 'numeric',
              }),
              amount: (-expense.amount).toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
              }),
              icon: name.includes('food') || name.includes('grocer')
                ? '🛒'
                : name.includes('transport') || name.includes('vehicle')
                  ? '🚗'
                  : '💳',
              route: '/expenses',
            };
          });

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading welcome data:', error);
      },
    });
  }
}
