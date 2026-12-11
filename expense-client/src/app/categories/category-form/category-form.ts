/**
 * Title: category-form.ts
 * Author: Leslie Espino
 * Date: 12/10/2026
 * Description: Handles the creation of a new category.
 * Sprint 3 - Student A
 */

import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Category } from '../../services/category';

@Component({
  selector: 'app-category-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './category-form.html',
  styleUrl: './category-form.css',
})
export class CategoryForm {
  userId: number | null = null;
  categoryId: number | null = null;
  name = '';
  description = '';

  successMessage = '';
  errorMessage = '';
  isSubmitting = false;

  constructor(
    private categoryService: Category,
    private cdr: ChangeDetectorRef
  ) {}

  // Validate and submit the category form.
  createCategory(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (
      this.userId === null ||
      !Number.isInteger(this.userId) ||
      this.userId <= 0 ||
      this.categoryId === null ||
      !Number.isInteger(this.categoryId) ||
      this.categoryId <= 0 ||
      !this.name.trim()
    ) {
      this.errorMessage = 'Please enter valid category information.';
      return;
    }

    const category = {
      userId: this.userId,
      categoryId: this.categoryId,
      name: this.name.trim(),
      description: this.description.trim(),
    };

    this.isSubmitting = true;

    this.categoryService.createCategory(category).subscribe({
      next: () => {
        this.successMessage = 'Category successfully created.';
        this.isSubmitting = false;

        // Clear the form after successful creation.
        this.userId = null;
        this.categoryId = null;
        this.name = '';
        this.description = '';

        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage =
          err.error?.message || 'Unable to create category.';

        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
}
