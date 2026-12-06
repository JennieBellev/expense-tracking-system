/**
 * Title: expense.ts
 * Author: Marcellino Modesto, Leslie Espino, Jennifer Snyder
 * Date: 11/28/2026
 * Description: Handles HTTP requests related to expenses by communicating with the Express backend API.
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Expense as ExpenseModel } from '../models/expense-model';
import { ExpenseSummary } from '../models/expense-summary';

export interface CreateExpense {
  userId: number;
  categoryId: number;
  amount: number;
  description: string;
  date: string;
}

export interface CreatedExpense extends CreateExpense {
  _id: string;
  dateCreated: string;
  dateModified: string;
}

@Injectable({
  providedIn: 'root',
})
export class Expense {
  // Base URL for expense-related API endpoints
  private apiUrl = 'http://localhost:3000/api/expenses';

  constructor(private http: HttpClient) {}

  /*
   * Sprint 1 - Student C (Jennifer Snyder)
   * Retrieves all expenses from the backend API.
   */
  getExpenses(): Observable<ExpenseModel[]> {
    return this.http.get<ExpenseModel[]>(this.apiUrl);
  }

  /*
   * Sprint 1 - Student A (Leslie Espino)
   * Sends a request to create a new expense.
   */
  createExpense(expense: CreateExpense): Observable<CreatedExpense> {
    return this.http.post<CreatedExpense>(this.apiUrl, expense);
  }

  /*
   * Sprint 1 - Student B (Marcellino Modesto)
   * Retrieves expense totals grouped by category.
   */
  getExpenseSummary(): Observable<ExpenseSummary[]> {
    return this.http.get<ExpenseSummary[]>(`${this.apiUrl}/summary`);
  }

  /*
   * Sprint 1 - Student B (Marcellino Modesto)
   * Retrieves an individual expense using its unique ID.
   */
  getExpenseById(id: string): Observable<ExpenseModel> {
    return this.http.get<ExpenseModel>(`${this.apiUrl}/${id}`);
  }

  /*
   * Sprint 2 - Student A (Leslie Espino)
   * Sends a request to update an existing expense.
   */
  updateExpense(id: string, expense: CreateExpense): Observable<CreatedExpense> {
    return this.http.put<CreatedExpense>(
      `${this.apiUrl}/${id}`,
      expense
    );
  }

  /*
   * Sprint 2 - Student B (Marcellino Modesto)
   * Deletes an individual expense using its unique ID.
   */
  deleteExpense(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
