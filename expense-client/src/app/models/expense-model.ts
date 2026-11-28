/*
 * Expense Model
 * Defines the structure of an individual expense returned by the API.
 */

export interface Expense {
  _id: string;
  userId: number;
  categoryId: number;
  amount: number;
  description: string;
  date: string;
}
