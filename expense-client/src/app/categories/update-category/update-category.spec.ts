/**
 * Title: update-category.spec.ts
 * Author: Leslie Espino
 * Date: 12/13/2026
 * Description: Unit tests for the Update Category component.
 * Sprint 4 - Student A
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';

import { UpdateCategory } from './update-category';
import { Category } from '../../services/category';
import { Category as CategoryModel } from '../../models/category-model';

describe('UpdateCategory', () => {
  let component: UpdateCategory;
  let fixture: ComponentFixture<UpdateCategory>;

  const existingCategory: CategoryModel = {
    _id: '675000000000000000000004',
    userId: 1000,
    categoryId: 4,
    name: 'Education',
    description: 'School supplies',
    dateCreated: '2026-12-10T00:00:00.000Z',
    dateModified: '2026-12-10T00:00:00.000Z',
  };

  const updatedCategory: CategoryModel = {
    ...existingCategory,
    name: 'Education Expenses',
    description: 'School supplies and tuition',
    dateModified: '2026-12-13T00:00:00.000Z',
  };

  const mockCategoryService = {
    getCategoryById: vi.fn(),
    updateCategory: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    mockCategoryService.getCategoryById.mockReturnValue(
      of(existingCategory)
    );

    mockCategoryService.updateCategory.mockReturnValue(
      of(updatedCategory)
    );

    await TestBed.configureTestingModule({
      imports: [UpdateCategory],
      providers: [
        provideRouter([]),
        {
          provide: Category,
          useValue: mockCategoryService,
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '4' }),
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UpdateCategory);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Test 1: Retrieve existing category information.
  it('should load the existing category information', () => {
    expect(mockCategoryService.getCategoryById)
      .toHaveBeenCalledWith(4);

    expect(component.categoryId).toBe(4);
    expect(component.name).toBe('Education');
    expect(component.description).toBe('School supplies');
    expect(component.categoryLoaded).toBe(true);
    expect(component.isLoading).toBe(false);
  });

  // Test 2: Successfully update an existing category.
  it('should successfully update a category', () => {
    component.name = 'Education Expenses';
    component.description = 'School supplies and tuition';

    component.updateCategory();

    expect(mockCategoryService.updateCategory)
      .toHaveBeenCalledWith(4, {
        name: 'Education Expenses',
        description: 'School supplies and tuition',
      });

    expect(component.successMessage)
      .toBe('Category successfully updated.');

    expect(component.isSubmitting).toBe(false);
  });

  // Test 3: Reject an empty category name.
  it('should reject an empty category name', () => {
    component.name = '   ';

    component.updateCategory();

    expect(component.errorMessage)
      .toBe('Please enter valid category information.');

    expect(mockCategoryService.updateCategory)
      .not.toHaveBeenCalled();
  });

  // Test 4: Handle an unsuccessful update.
  it('should display an error when the update fails', () => {
    mockCategoryService.updateCategory.mockReturnValue(
      throwError(() => ({
        error: {
          message: 'Category name already exists.',
        },
      }))
    );

    component.name = 'Food';
    component.updateCategory();

    expect(component.errorMessage)
      .toBe('Category name already exists.');

    expect(component.successMessage).toBe('');
    expect(component.isSubmitting).toBe(false);
  });
});
