/**
 * Title: category-search.spec.ts
 * Author: Jennifer Snyder
 * Date: 12/09/2026
 * Description: Unit tests for the CategorySearch component.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { CategorySearch } from './category-search';
import { Category as CategoryService } from '../../services/category';
import { Category as CategoryModel } from '../../models/category-model';

describe('CategorySearch', () => {
  let component: CategorySearch;
  let fixture: ComponentFixture<CategorySearch>;
  let mockCategoryService: { searchCategories: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockCategoryService = {
      searchCategories: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [CategorySearch],
      providers: [{ provide: CategoryService, useValue: mockCategoryService }],
    }).compileComponents();

    fixture = TestBed.createComponent(CategorySearch);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Unit Test 1: Component creation - added by Jennie Snyder
  it('should create the CategorySearch component', () => {
    expect(component).toBeTruthy();
  });

  // Unit Test 2: Displays matching categories on search - added by Jennie Snyder
  it('should call searchCategories and display matching results', () => {
    const mockResults: CategoryModel[] = [
      {
        _id: '650c1f1e1c9d440000a1b1c1',
        userId: 1000,
        categoryId: 1,
        name: 'Food',
        description: 'Meals and groceries',
        dateCreated: '2026-01-01T00:00:00.000Z',
      },
    ];

    mockCategoryService.searchCategories.mockReturnValue(of(mockResults));

    component.searchTerm = 'Food';
    component.onSearch();
    fixture.detectChanges();

    expect(mockCategoryService.searchCategories).toHaveBeenCalledWith('Food');
    expect(component.categories.length).toBe(1);
    expect(component.categories[0].name).toBe('Food');
    expect(component.errorMessage).toBe('');
  });

  // Unit Test 3: Handles API errors gracefully - added by Jennie Snyder
  it('should display an error message when searchCategories fails', () => {
    mockCategoryService.searchCategories.mockReturnValue(
      throwError(() => new Error('API Error'))
    );

    component.searchTerm = 'Food';
    component.onSearch();
    fixture.detectChanges();

    expect(component.errorMessage).toBe(
      'Failed to search categories. Please try again.'
    );
    expect(component.categories).toEqual([]);
  });
});
