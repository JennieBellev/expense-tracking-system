import { Routes } from '@angular/router';
import { CategoryForm } from './categories/category-form/category-form';
import { CategoryList } from './categories/category-list/category-list';
import { ExpenseDetail } from './expenses/expense-detail/expense-detail';
import { ExpenseForm } from './expenses/expense-form/expense-form';
import { ExpenseList } from './expenses/expense-list/expense-list';
import { Summary } from './summary/summary';



export const routes: Routes = [
  {
    path: '',
    redirectTo: 'expenses',
    pathMatch: 'full'
  },
  {
    path: 'expenses',
    component: ExpenseList
  },
  {
    path: 'expenses/new',
    component: ExpenseForm
  },
  {
    path: 'expenses/:id',
    component: ExpenseDetail
  },
  {
    path: 'categories',
    component: CategoryList
  },
  {
    path: 'categories/new',
    component: CategoryForm
  },
  {
    path: 'summary',
    component: Summary
  },
  {
    path: '**',
    redirectTo: 'expenses'
  }
];
