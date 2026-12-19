/*
 *Author: MArcellino Modesto
 * Date: 12/12/2026
 * Title: category.spec.ts
 * Tests the Category service's ability to delete categories
 * and handle API errors.
 */

import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { Category } from './category';

describe('Category', () => {
  let service: Category;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [Category, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(Category);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  // Verifies that no unexpected HTTP requests remain after each test
  afterEach(() => {
    httpTestingController.verify();
  });

  // Tests whether the service sends a DELETE request for a category
  it('should send a DELETE request for a category by ID', () => {
    service.deleteCategory('650c1f1e1c9d440000a1b1c1').subscribe();

    const request = httpTestingController.expectOne(
      'https://expense-tracking-system-group-two.onrender.com/api/categories/650c1f1e1c9d440000a1b1c1',
    );

    expect(request.request.method).toBe('DELETE');

    request.flush(null);
  });

  // Tests how the service handles a server error when deleting a category
  it('should handle an API error when deleting a category', () => {
    service.deleteCategory('650c1f1e1c9d440000a1b1c1').subscribe({
      next: () => {
        throw new Error('Expected an HTTP error');
      },
      error: (error) => {
        expect(error.status).toBe(500);
      },
    });

    const request = httpTestingController.expectOne(
      'https://expense-tracking-system-group-two.onrender.com/api/categories/650c1f1e1c9d440000a1b1c1',
    );

    request.flush({ message: 'Database unavailable' }, { status: 500, statusText: 'Server Error' });
  });

  // Tests how the service handles a 404 response when deleting a category
  it('should handle a 404 error when deleting a category that does not exist', () => {
    service.deleteCategory('999').subscribe({
      next: () => {
        throw new Error('Expected an HTTP error');
      },
      error: (error) => {
        expect(error.status).toBe(404);
      },
    });

    const request = httpTestingController.expectOne('https://expense-tracking-system-group-two.onrender.com/api/categories/999');

    request.flush({ message: 'Category not found' }, { status: 404, statusText: 'Not Found' });
  });
});
