import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ReadCategory } from './read-category';
import { Category as CategoryService } from '../../services/category';
let component: ReadCategory;
let fixture: ComponentFixture<ReadCategory>;

describe('ReadCategory', () => {
  let component: ReadCategory;
  let fixture: ComponentFixture<ReadCategory>;

  let categoryService: {
    getCategoryById: ReturnType<typeof vi.fn>;
  };

  const routeMock = {
    snapshot: {
      paramMap: convertToParamMap({ id: '2' }),
    },
  };

  const mockCategory = {
    _id: '650c1f1e1c9d440000a1b1c2',
    userId: 1000,
    categoryId: 2,
    name: 'Transportation',
    description: 'Travel expenses',
  };

  beforeEach(async () => {
    categoryService = {
      getCategoryById: vi.fn(),
    };

    routeMock.snapshot.paramMap = convertToParamMap({ id: '2' });

    await TestBed.configureTestingModule({
      imports: [ReadCategory],
      providers: [
        {
          provide: CategoryService,
          useValue: categoryService,
        },
        {
          provide: ActivatedRoute,
          useValue: routeMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ReadCategory);
    component = fixture.componentInstance;
  });

  // Tests whether the component retrieves a category by ID
  it('should retrieve a category by ID', () => {
    categoryService.getCategoryById.mockReturnValue(of(mockCategory));

    component.ngOnInit();

    expect(categoryService.getCategoryById).toHaveBeenCalledWith(2);
    expect(component.category).toEqual(mockCategory);
    expect(component.isLoading).toBe(false);
  });

  // Tests whether the component handles a missing category ID
  it('should handle a missing category ID', () => {
    routeMock.snapshot.paramMap = convertToParamMap({});

    component.ngOnInit();

    expect(categoryService.getCategoryById).not.toHaveBeenCalled();
    expect(component.errorMessage).toBe('Category ID was not provided.');
    expect(component.isLoading).toBe(false);
  });

  // Tests whether the component handles an API error
  it('should handle an API error', () => {
    categoryService.getCategoryById.mockReturnValue(
      throwError(() => new Error('Unable to retrieve category')),
    );

    component.ngOnInit();

    expect(component.errorMessage).toBe('Unable to retrieve category.');
    expect(component.isLoading).toBe(false);
  });
});
