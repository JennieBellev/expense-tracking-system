import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface RecentExpensePreview {
  title: string;
  date: string;
  amount: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-welcome',
  imports: [RouterLink],
  templateUrl: './welcome.html',
  styleUrl: './welcome.css',
})
export class Welcome {
  recentExpenses: RecentExpensePreview[] = [
    {
      title: 'Weekly grocery shopping',
      date: '11/21/2026',
      amount: '-$72.34',
      icon: '🛒',
      route: '/expenses',
    },
    {
      title: 'Vehicle oil change',
      date: '11/21/2026',
      amount: '-$85.00',
      icon: '🚗',
      route: '/expenses',
    },
  ];
}
