/**
 * Title: expense.ts
 * Author: Marcellino Modesto, Jennifer Snyder
 * Date: 11/28/2026
 * Description: Handles HTTP requests related to expenses by communicating with the Express backend API.
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Expense as ExpenseModel } from '../models/expense-model';
import { ExpenseSummary } from '../models/expense-summary';

@Injectable({
  providedIn: 'root',
})
export class Expense {
  // Base URL for expense-related API endpoints
  private apiUrl = 'http://localhost:3000/api/expenses';

  constructor(private http: HttpClient) {}

  /*
   * Retrieves all expenses from the backend API.
   * @returns An observable containing an array of expense records.
   */
  getExpenses(): Observable<ExpenseModel[]> {
    return this.http.get<ExpenseModel[]>(this.apiUrl);
  }

  /*
   * Retrieves expense totals grouped by category.
   * Returns an observable containing the expense summary records.
   */
  getExpenseSummary(): Observable<ExpenseSummary[]> {
    return this.http.get<ExpenseSummary[]>(`${this.apiUrl}/summary`);
  }

  /*
   * Retrieves an individual expense using its unique ID.
   * @param id - The ID of the expense to retrieve.
   * @returns An observable containing the requested expense.
   */
  getExpenseById(id: string): Observable<ExpenseModel> {
    return this.http.get<ExpenseModel>(`${this.apiUrl}/${id}`);
  }
}
