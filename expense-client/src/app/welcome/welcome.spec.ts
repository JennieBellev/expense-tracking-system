import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { Welcome } from './welcome';
import { Expense as ExpenseService } from '../services/expense';
import { Category as CategoryService } from '../services/category';

describe('Welcome', () => {
  let component: Welcome;
  let fixture: ComponentFixture<Welcome>;

  /*
   * Modified by: Leslie Espino
   * Date: 12/20/2026
   * Added mock services and tests for dynamic welcome page data.
   */

  const now = new Date();

  const currentMonth = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), 15)
  ).toISOString();

  const previousMonth = new Date(
    Date.UTC(now.getFullYear(), now.getMonth() - 1, 15)
  ).toISOString();

  const mockExpenses = [
    {
      _id: '1',
      userId: 1,
      categoryId: 1,
      amount: 72.34,
      description: 'Weekly grocery shopping',
      date: currentMonth,
    },
    {
      _id: '2',
      userId: 1,
      categoryId: 2,
      amount: 85.00,
      description: 'Vehicle oil change',
      date: previousMonth,
    },
    {
      _id: '3',
      userId: 1,
      categoryId: 1,
      amount: 20.00,
      description: 'Previous grocery shopping',
      date: new Date(
        Date.UTC(now.getFullYear(), now.getMonth() - 2, 15)
      ).toISOString(),
    },
  ];

  const mockCategories = [
    {
      _id: '1',
      userId: 1,
      categoryId: 1,
      name: 'Food',
      description: 'Food expenses',
    },
    {
      _id: '2',
      userId: 1,
      categoryId: 2,
      name: 'Transportation',
      description: 'Vehicle expenses',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Welcome],
      providers: [
        provideRouter([]),
        {
          provide: ExpenseService,
          useValue: {
            getExpenses: () => of(mockExpenses),
          },
        },
        {
          provide: CategoryService,
          useValue: {
            getCategories: () => of(mockCategories),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Welcome);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate total tracked expenses', () => {
    expect(component.totalExpenses).toBe('$177.34');
  });

  it('should calculate expenses for the current month', () => {
    expect(component.monthlyExpenses).toBe('$72.34');
  });

  it('should display the active category count', () => {
    expect(component.activeCategories).toBe(2);
  });

  it('should display the two most recent expenses', () => {
    expect(component.recentExpenses.length).toBe(2);
    expect(component.recentExpenses[0].title)
      .toBe('Weekly grocery shopping');
    expect(component.recentExpenses[1].title)
      .toBe('Vehicle oil change');
  });

  it('should preserve the appropriate expense icons', () => {
    expect(component.recentExpenses[0].icon).toBe('🛒');
    expect(component.recentExpenses[1].icon).toBe('🚗');
  });

  it('should handle empty expense and category data', () => {
    TestBed.inject(ExpenseService).getExpenses = () => of([]);
    TestBed.inject(CategoryService).getCategories = () => of([]);

    component.ngOnInit();

    expect(component.totalExpenses).toBe('$0.00');
    expect(component.monthlyExpenses).toBe('$0.00');
    expect(component.activeCategories).toBe(0);
    expect(component.recentExpenses.length).toBe(0);
  });
});
