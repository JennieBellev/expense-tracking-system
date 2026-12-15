import { Routes } from '@angular/router';
import { CategoryForm } from './categories/category-form/category-form';
import { CategoryList } from './categories/category-list/category-list';
import { CategorySearch } from './categories/category-search/category-search'; // added by Jennie Snyder
import { ExpenseDetail } from './expenses/expense-detail/expense-detail';
import { ExpenseForm } from './expenses/expense-form/expense-form';
import { ExpenseList } from './expenses/expense-list/expense-list';
import { ExpenseEdit } from './expenses/expense-edit/expense-edit';
import { ExpenseSearch } from './expenses/expense-search/expense-search'; // added by Jennie Snyder
import { Summary } from './summary/summary';
import { ReadCategory } from './categories/read-category/read-category';
import { UpdateCategory } from './categories/update-category/update-category';
import { Welcome } from './welcome/welcome'; // added by Jennie Snyder Student C

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'welcome',
    pathMatch: 'full',
  },
  {
    path: 'expenses',
    component: ExpenseList,
  },
  {
    path: 'expenses/new',
    component: ExpenseForm,
  },
  // Sprint 2 - Student C (Jennifer Snyder) - placed above expenses/:id - added by Jennie Snyder
  {
    path: 'expenses/search',
    component: ExpenseSearch,
  },
  // Sprint 2 - Student A (Leslie Espino)
  {
    path: 'expenses/:id/edit',
    component: ExpenseEdit,
  },
  {
    path: 'expenses/:id',
    component: ExpenseDetail,
  },
  {
    path: 'categories',
    component: CategoryList,
  },
  {
    path: 'categories/new',
    component: CategoryForm,
  },
  // Sprint 4 - Student C (Jennifer Snyder)
  {
    path: 'categories/search',
    component: CategorySearch,
  },
  // Sprint 4 - Student A (Leslie Espino)
  {
    path: 'categories/:id/edit',
    component: UpdateCategory,
  },
  // Sprint 3 - Student B (Marcellino Modesto)
  {
    path: 'categories/:id',
    component: ReadCategory,
  },
  {
    path: 'summary',
    component: Summary,
  },
  {
    path: 'welcome', // added by Jennie Snyder Student C
    component: Welcome,
  },
  {
    path: '**',
    redirectTo: 'welcome',
  },
];
