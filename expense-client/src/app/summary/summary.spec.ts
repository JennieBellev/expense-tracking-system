import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { Summary } from './summary';
import { Expense as ExpenseService } from '../services/expense';
import { Category as CategoryService } from '../services/category';

describe('Summary', () => {
  let component: Summary;
  let fixture: ComponentFixture<Summary>;

  /*
   * Modified by: Leslie Espino
   * Date: 12/20/2026
   * Added mock services to prevent live API requests during testing.
   */

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Summary],
      providers: [
        provideRouter([]),
        {
          provide: ExpenseService,
          useValue: {
            getExpenses: () => of([]),
          },
        },
        {
          provide: CategoryService,
          useValue: {
            getCategories: () => of([]),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Summary);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
