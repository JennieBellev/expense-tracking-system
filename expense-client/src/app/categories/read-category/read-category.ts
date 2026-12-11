import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Category as CategoryModel } from '../../models/category-model';
import { Category as CategoryService } from '../../services/category';

@Component({
  selector: 'app-read-category',
  imports: [DatePipe, RouterLink],
  templateUrl: './read-category.html',
  styleUrl: './read-category.css',
})
export class ReadCategory implements OnInit {
  category: CategoryModel | null = null; // Stores the retrieved category
  isLoading = true; //Tracks whether the API request is running
  errorMessage = ''; // Stores an error message if retrieval fails

  constructor(
    private route: ActivatedRoute,
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef,
  ) {}

  /*
   * Retrieves the category ID from the URL and requests the corresponding record.
   * Updates the component state depending on whether the request succeeds or fails.
   */
  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    // Check whether the URL contains a category ID
    if (!idParam) {
      this.errorMessage = 'Category ID was not provided.';
      this.isLoading = false;
      return;
    }

    // Convert the URL parameter from a string to a number
    const id = Number(idParam);

    // Check whether the category ID is a valid number
    if (!Number.isInteger(id)) {
      this.errorMessage = 'Invalid category ID.';
      this.isLoading = false;
      return;
    }

    // Request the individual expense from the backend
    this.categoryService.getCategoryById(id).subscribe({
      next: (category) => {
        this.category = category;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Unable to retrieve category.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
