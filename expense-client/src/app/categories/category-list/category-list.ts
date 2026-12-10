/**
 * Title: category-list.ts
 * Author: Jennifer Snyder
 * Date: 12/09/2026
 * Description: Category List Component that retrieves and displays all categories.
 */

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Category as CategoryModel } from '../../models/category-model';
import { Category as CategoryService } from '../../services/category';

@Component({
  selector: 'app-category-list',
  imports: [RouterLink],
  templateUrl: './category-list.html',
  styleUrl: './category-list.css',
})
export class CategoryList implements OnInit {
  categories: CategoryModel[] = []; // Stores all retrieved categories
  isLoading = true; // Tracks whether the API request is in progress
  errorMessage = ''; // Stores an error message if retrieval fails

  constructor(
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  /**
   * Requests all categories from CategoryService and updates component state.
   */
  loadCategories(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.categoryService.getCategories().subscribe({
      next: (data) => {
        this.categories = [...data].sort((a, b) => a.categoryId - b.categoryId);
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error retrieving categories:', err);
        this.errorMessage = 'Unable to load categories. Please try again later.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
