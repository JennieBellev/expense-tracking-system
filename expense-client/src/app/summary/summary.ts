import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Shape for each overview card on the summary page
interface SummaryMetric {
  label: string;
  value: string;
  detail: string;
}

/**
 * Summary component: renders a snapshot of the user's tracked expenses, including total amount, number of logged expenses, and active categories. Each metric is displayed in a card format for easy readability.
 */
@Component({
  selector: 'app-summary',
  imports: [RouterLink],
  templateUrl: './summary.html',
  styleUrl: './summary.css',
})
export class Summary {
  // Starter summary cards can be wired to ExpenseService / CategoryService
  metrics: SummaryMetric[] = [
    {
      label: 'Total Tracked',
      value: '$192.34',
      detail: 'Across current recorded expenses',
    },
    {
      label: 'Logged Expenses',
      value: '4',
      detail: 'Groceries, auto, concert, pet care',
    },
    {
      label: 'Active Categories',
      value: '3',
      detail: 'Food, Entertainment, Transportation',
    },
  ];
}
