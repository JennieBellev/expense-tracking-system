/*
 * Expense Summary Model
 * Defines the structure of expense summary information grouped by category.
 */

export interface ExpenseSummary {
  total: number;
  categoryId: number;
  categoryName: string;
}

