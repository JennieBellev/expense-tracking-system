/**
 * Title: category.ts
 * Author: Jennifer Snyder
 * Date: 12/09/2026
 * Description: Handles HTTP requests related to categories by communicating with the Express backend API.
 */

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Category as CategoryModel } from '../models/category-model';

@Injectable({
  providedIn: 'root',
})
export class Category {
  // Base URL for category-related API endpoints
  private apiUrl = 'https://expense-tracking-system-group-two.onrender.com/api/categories';

  constructor(private http: HttpClient) {}

  /*
   * Sprint 3 - Student C (Jennifer Snyder)
   * Retrieves all categories from the backend API.
   */
  getCategories(): Observable<CategoryModel[]> {
    return this.http.get<CategoryModel[]>(this.apiUrl);
  }

  /*
   * Sprint 3 - Student B (Marcellino Modesto)
   * Retrieves a single category by its numeric category ID.
   */
  getCategoryById(id: number): Observable<CategoryModel> {
    return this.http.get<CategoryModel>(`${this.apiUrl}/${id}`);
  }

  /*
   * Sprint 4 - Student C (Jennifer Snyder)
   * Searches categories by keyword via GET /api/categories/search?q=<keyword>.
   */
  searchCategories(query: string): Observable<CategoryModel[]> {
    const params = new HttpParams().set('q', query.trim());
    return this.http.get<CategoryModel[]>(`${this.apiUrl}/search`, { params });
  }

  /*
   * Sprint 3 - Student A (Leslie Espino)
   * Date: 12/10/2026
   * Creates a new category through the backend API.
   */
  createCategory(category: {
    userId: number;
    categoryId: number;
    name: string;
    description: string;
  }): Observable<CategoryModel> {
    return this.http.post<CategoryModel>(this.apiUrl, category);
  }

  /*
   * Sprint 4 - Student B (Marcellino Modesto)
   * Deletes an individual category using its unique ID.
   */
  deleteCategory(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /*
   * Sprint 4 - Student A (Leslie Espino)
   * Date: 12/13/2026
   * Updates an existing category through the backend API.
   */
  updateCategory(
    id: number,
    category: {
      name: string;
      description: string;
    }
  ): Observable<CategoryModel> {
    return this.http.put<CategoryModel>(
      `${this.apiUrl}/${id}`,
      category
    );
  }
}
