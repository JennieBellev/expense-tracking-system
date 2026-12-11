/**
 * Title: category-form.spec.ts
 * Author: Leslie Espino
 * Date: 12/10/2026
 * Description: Unit tests for the Create Category component.
 * Sprint 3 - Student A
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { CategoryForm } from './category-form';
import { Category } from '../../services/category';

describe('CategoryForm', () => {
  let component: CategoryForm;
  let fixture: ComponentFixture<CategoryForm>;

  const categoryService = {
    createCategory: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [CategoryForm],
      providers: [
        { provide: Category, useValue: categoryService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Unit Test 1: Successfully create a category.
  it('should create a category with valid information', () => {
    const category = {
      userId: 1000,
      categoryId: 10,
      name: 'Education',
      description: 'School supplies',
    };

    categoryService.createCategory.mockReturnValue(
      of({
        ...category,
        _id: '650c1f1e1c9d440000a1b1c3',
      })
    );

    component.userId = category.userId;
    component.categoryId = category.categoryId;
    component.name = category.name;
    component.description = category.description;

    component.createCategory();

    expect(categoryService.createCategory)
      .toHaveBeenCalledWith(category);

    expect(component.successMessage)
      .toBe('Category successfully created.');

    expect(component.name).toBe('');
    expect(component.userId).toBeNull();
    expect(component.categoryId).toBeNull();
    expect(component.description).toBe('');
    expect(component.isSubmitting).toBe(false);
  });

  // Unit Test 2: Reject incomplete category information.
  it('should reject a category with a missing name', () => {
    component.userId = 1000;
    component.categoryId = 10;
    component.name = '';

    component.createCategory();

    expect(component.errorMessage)
      .toBe('Please enter valid category information.');

    expect(categoryService.createCategory)
      .not.toHaveBeenCalled();
  });

  // Unit Test 3: Display an API error message.
  it('should display an error when category creation fails', () => {
    categoryService.createCategory.mockReturnValue(
      throwError(() => ({
        error: { message: 'Invalid user ID.' },
      }))
    );

    component.userId = 9999;
    component.categoryId = 10;
    component.name = 'Education';
    component.description = 'School supplies';

    component.createCategory();

    expect(component.errorMessage)
      .toBe('Invalid user ID.');

    expect(component.successMessage).toBe('');
    expect(component.isSubmitting).toBe(false);
  });
});
