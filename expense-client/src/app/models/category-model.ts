/**
- Title: category-model.ts
- Author: Jennifer Snyder
- Date: 12/09/2026
- Description: Defines the structure of an individual category returned by the API.
 */

export interface Category {
  _id: string; // Unique identifier for the category
  userId: number; // Identifier for the user who owns the category
  categoryId: number; // Identifier for the category
  name: string; // Name of the category
  description: string; // Description of the category
  dateCreated?: string; // Timestamp when the category was created
  dateModified?: string; // Timestamp when the category was last updated
}

