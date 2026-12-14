/**
 * Title: category-search.ts
 * Author: Jennifer Snyder
 * Date: 12/09/2026
 * Description: Component for searching categories by keyword.
 */

import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Category as CategoryService } from '../../services/category';
import { Category as CategoryModel } from '../../models/category-model';

@Component({
  selector: 'app-category-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './category-search.html',
  styleUrl: './category-search.css',
})
export class CategorySearch {
  searchTerm = '';
  categories: CategoryModel[] = [];
  hasSearched = false;
  errorMessage = '';

  constructor(
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  onSearch(): void {
    this.errorMessage = '';
    this.hasSearched = true;

    this.categoryService.searchCategories(this.searchTerm).subscribe({
      next: (data) => {
        this.categories = data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error searching categories:', err);
        this.errorMessage = 'Failed to search categories. Please try again.';
        this.categories = [];
        this.cdr.detectChanges();
      },
    });
  }

  onClear(): void {
    this.searchTerm = '';
    this.categories = [];
    this.hasSearched = false;
    this.errorMessage = '';
  }
}
