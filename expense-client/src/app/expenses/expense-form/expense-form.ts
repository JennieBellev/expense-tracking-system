/**
- Title: expense-form.ts
- Author: Leslie Espino
- Updated by: Jennifer Snyder (Student C) 12/15/2026
- Date: 11/26/2026
- Sprint 1
- Task: Create Expense
- Description: Handles expense form validation,
- category selection, and expense submission.
 */

import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Expense } from '../../services/expense';

interface CategoryOption {
  categoryId: number;
  name: string;
}

@Component({
  selector: 'app-expense-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './expense-form.html',
  styleUrl: './expense-form.css',
})
export class ExpenseForm implements OnInit {
  private fb = inject(FormBuilder);
  private expenseService = inject(Expense);
  private router = inject(Router);
  private http = inject(HttpClient, { optional: true });

  successMessage = '';
  errorMessage = '';
  isSubmitting = false;

  // Fallback category options, updated dynamically from /api/categories on init.
  categories: CategoryOption[] = [
    { categoryId: 1, name: 'Food' },
    { categoryId: 2, name: 'Transportation' },
    { categoryId: 3, name: 'Entertainment' }
  ];

  // Create the expense form with required validation.
  expenseForm = this.fb.nonNullable.group({
    userId: [1000, [
      Validators.required,
      Validators.min(1)
    ]],
    description: ['', Validators.required],
    amount: [0, [
      Validators.required,
      Validators.min(0.01)
    ]],
    date: ['', Validators.required],
    categoryId: [0, [
      Validators.required,
      Validators.min(1)
    ]]
  });

  ngOnInit(): void {
    this.http?.get<CategoryOption[]>('https://expense-tracking-system-group-two.onrender.com/api/categories').subscribe({
      next: (data) => {
        if (data.length > 0) {
          this.categories = data;
        }
      },
      error: () => {},
    });
  }

  // Submit the expense to the API.
  onSubmit(): void {
    if (this.isSubmitting) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    if (this.expenseForm.invalid) {
      this.expenseForm.markAllAsTouched();
      this.errorMessage = 'Please complete all required fields.';
      return;
    }

    this.isSubmitting = true;

    this.expenseService.createExpense(
      this.expenseForm.getRawValue()
    ).subscribe({
      next: () => {
        this.successMessage = 'Expense created successfully!';
        this.expenseForm.reset();
        this.isSubmitting = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to create expense.';
        this.isSubmitting = false;
      }
    });
  }

  // Return to the expense list without saving.
  onCancel(): void {
    this.router.navigate(['/expenses']);
  }
}
