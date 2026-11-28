/**
 * Title: expense-form.ts
 * Author: Leslie Espino
 * Date: 11/26/2026
 * Sprint 1
 * Task: Create Expense
 * Description: Handles expense form validation,
 * category selection, and expense submission.
 */

import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Expense } from '../../services/expense';

@Component({
  selector: 'app-expense-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './expense-form.html',
  styleUrl: './expense-form.css',
})
export class ExpenseForm {
  private fb = inject(FormBuilder);
 private expenseService = inject(Expense);
  private router = inject(Router);

  successMessage = '';
  errorMessage = '';
  isSubmitting = false;

  // Temporary category options until the category API is available.
  categories = [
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
