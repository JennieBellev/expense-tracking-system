/**
 * Title: category-list.spec.ts
 * Author: Jennifer Snyder
 * Date: 12/09/2026
 * Description: Unit tests for CategoryList component (happy path, empty state, and error handling).
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { of, throwError } from 'rxjs';

import { CategoryList } from './category-list';
import { Category as CategoryService } from '../../services/category';

describe('CategoryList', () => {
  let component: CategoryList;
  let fixture: ComponentFixture<CategoryList>;

  let categoryService: {
    getCategories: ReturnType<typeof vi.fn>;
    deleteCategory: ReturnType<typeof vi.fn>;
  };

  const mockCategories = [
    {
      _id: '650c1f1e1c9d440000a1b1c1',
      userId: 1000,
      categoryId: 1,
      name: 'Food',
      description: 'Expenses related to food and dining.',
      dateCreated: '2021-01-01T00:00:00.000Z',
      dateModified: '2021-01-01T00:00:00.000Z',
    },
    {
      _id: '650c1f1e1c9d440000a1b1c2',
      userId: 1000,
      categoryId: 2,
      name: 'Transportation',
      description: 'Expenses related to transportation and travel.',
      dateCreated: '2021-01-01T00:00:00.000Z',
      dateModified: '2021-01-01T00:00:00.000Z',
    },
  ];

  beforeEach(async () => {
    categoryService = {
      getCategories: vi.fn().mockReturnValue(of([])),
      deleteCategory: vi.fn().mockReturnValue(of({})),
    };

    await TestBed.configureTestingModule({
      imports: [CategoryList],
      providers: [
        provideRouter([]),
        {
          provide: CategoryService,
          useValue: categoryService,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryList);
    component = fixture.componentInstance;
  });

  // Unit Test 1: Happy path - retrieves and displays all categories
  it('should retrieve and display all categories', () => {
    categoryService.getCategories.mockReturnValue(of(mockCategories));

    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(categoryService.getCategories).toHaveBeenCalled();
    expect(component.categories).toEqual(mockCategories);
    expect(component.isLoading).toBe(false);

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Food');
    expect(compiled.textContent).toContain('Transportation');
  });

  // Unit Test 2: Empty state - displays message when no categories exist
  it('should display an empty state message when no categories exist', () => {
    categoryService.getCategories.mockReturnValue(of([]));

    fixture.detectChanges();

    expect(categoryService.getCategories).toHaveBeenCalled();
    expect(component.categories).toEqual([]);
    expect(component.isLoading).toBe(false);

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.status-message')?.textContent).toContain(
      'No categories found.',
    );
  });

  // Unit Test 3: Failure path - handles API error gracefully
  it('should display an error message when retrieving categories fails', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    categoryService.getCategories.mockReturnValue(
      throwError(() => new Error('Unable to load categories')),
    );

    fixture.detectChanges();

    expect(component.errorMessage).toBe('Unable to load categories. Please try again later.');
    expect(component.isLoading).toBe(false);
    expect(consoleSpy).toHaveBeenCalled();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.error-message')?.textContent).toContain(
      'Unable to load categories',
    );

    consoleSpy.mockRestore();
  });

   /*
   * Sprint 4 - Student B (Marcellino Modesto)
   * Unit tests to delete an individual category.
   */

  // Unit Test 4: Successfully deletes a category and reloads the list
  it('should delete a category and reload the category list', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const categoryId = mockCategories[0]._id;

    categoryService.getCategories.mockReturnValue(of(mockCategories));
    categoryService.deleteCategory.mockReturnValue(of({}));

    fixture.detectChanges();

    component.deleteCategory(categoryId);

    expect(confirmSpy).toHaveBeenCalled();
    expect(categoryService.deleteCategory).toHaveBeenCalledWith(categoryId);
    expect(categoryService.getCategories).toHaveBeenCalledTimes(2);

    confirmSpy.mockRestore();
  });

  // Unit Test 5: Does not delete when the user cancels confirmation
  it('should not delete a category when confirmation is cancelled', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const categoryId = mockCategories[0]._id;

    fixture.detectChanges();

    component.deleteCategory(categoryId);

    expect(confirmSpy).toHaveBeenCalled();
    expect(categoryService.deleteCategory).not.toHaveBeenCalled();

    confirmSpy.mockRestore();
  });

  // Unit Test 6: Displays an error when category deletion fails
  it('should display an error message when deleting a category fails', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const categoryId = mockCategories[0]._id;

    categoryService.deleteCategory.mockReturnValue(
      throwError(() => new Error('Unable to delete category')),
    );

    fixture.detectChanges();

    component.deleteCategory(categoryId);

    expect(component.errorMessage).toBe('Unable to delete category. Please try again.');
    expect(consoleSpy).toHaveBeenCalled();

    confirmSpy.mockRestore();
    consoleSpy.mockRestore();
  });
});
