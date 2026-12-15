/**
 * Title: update-category.ts
 * Author: Leslie Espino
 * Date: 12/13/2026
 * Description: Retrieves and updates an existing category.
 * Sprint 4 - Student A
 */

import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Category } from '../../services/category';

@Component({
  selector: 'app-update-category',
  imports: [CommonModule, FormsModule],
  templateUrl: './update-category.html',
  styleUrl: './update-category.css',
})
export class UpdateCategory implements OnInit {
  categoryId: number | null = null;
  name = '';
  description = '';

  successMessage = '';
  errorMessage = '';
  isLoading = true;
  isSubmitting = false;
  categoryLoaded = false;

  constructor(
    private categoryService: Category,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.errorMessage = 'Invalid category ID.';
      this.isLoading = false;
      return;
    }

    this.categoryId = id;

    // Retrieve the existing category information.
    this.categoryService.getCategoryById(id).subscribe({
      next: (category) => {
        this.name = category.name;
        this.description = category.description;
        this.categoryLoaded = true;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage =
          err.error?.message || 'Unable to retrieve category.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  // Validate and submit the updated category information.
  updateCategory(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (
      !this.categoryLoaded ||
      this.categoryId === null ||
      !this.name.trim()
    ) {
      this.errorMessage = 'Please enter valid category information.';
      return;
    }

    const category = {
      name: this.name.trim(),
      description: this.description.trim(),
    };

    this.isSubmitting = true;

    this.categoryService.updateCategory(
      this.categoryId,
      category
    ).subscribe({
      next: () => {
        this.successMessage = 'Category successfully updated.';
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage =
          err.error?.message || 'Unable to update category.';
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
}
