/**
 * Title: expense-edit.ts
 * Author: Leslie Espino
 * Date: 12/03/2026
 * Sprint 2
 * Task: Update Expense
 * Description: Loads an existing expense, validates
 * changes, and submits updated expense information.
 */

import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Expense } from '../../services/expense';

@Component({
  selector: 'app-expense-edit',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './expense-edit.html',
  styleUrl: './expense-edit.css',
})
export class ExpenseEdit implements OnInit {
  private fb = inject(FormBuilder);
  private expenseService = inject(Expense);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  expenseId = '';
  successMessage = '';
  errorMessage = '';
  isLoading = true;
  isSubmitting = false;
  expenseLoaded = false;

  // Temporary categories until the category API is available.
  categories = [
    { categoryId: 1, name: 'Food' },
    { categoryId: 2, name: 'Transportation' },
    { categoryId: 3, name: 'Entertainment' }
  ];

  // Form validation for updated expense information.
  expenseForm = this.fb.nonNullable.group({
    userId: [0, [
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

  // Retrieve the selected expense when the component loads.
  ngOnInit(): void {
    this.expenseId = this.route.snapshot.paramMap.get('id') || '';

    if (!this.expenseId.trim()) {
      this.errorMessage = 'Expense ID is required.';
      this.isLoading = false;
      return;
    }

    this.expenseService.getExpenseById(this.expenseId).subscribe({
      next: (expense) => {
        this.expenseForm.patchValue({
          userId: expense.userId,
          description: expense.description,
          amount: expense.amount,
          date: expense.date.substring(0, 10),
          categoryId: expense.categoryId
        });

        this.expenseLoaded = true;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load expense.';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Submit the updated expense information.
  onSubmit(): void {
    if (this.isSubmitting || this.isLoading || !this.expenseLoaded) {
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

    this.expenseService.updateExpense(
      this.expenseId,
      this.expenseForm.getRawValue()
    ).subscribe({
      next: () => {
        this.successMessage = 'Expense updated successfully!';
        this.isSubmitting = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to update expense.';
        this.isSubmitting = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Return to the expense list without saving.
  onCancel(): void {
    this.router.navigate(['/expenses']);
  }
}
