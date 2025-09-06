import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';

import { TaskFormComponent } from './task-form.component';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task.model';

describe('TaskFormComponent', () => {
  let component: TaskFormComponent;
  let fixture: ComponentFixture<TaskFormComponent>;
  let mockTaskService: jasmine.SpyObj<TaskService>;
  let mockSnackBar: jasmine.SpyObj<MatSnackBar>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivatedRoute: any;

  const mockTask: Task = {
    id: '1',
    title: 'Test Task',
    description: 'Test Description',
    priority: 'medium',
    completed: false,
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-01-01T00:00:00Z'
  };

  beforeEach(async () => {
    const taskServiceSpy = jasmine.createSpyObj('TaskService', [
      'getTask', 'createTask', 'updateTask'
    ]);
    const snackBarSpy = jasmine.createSpyObj('MatSnackBar', ['open']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    
    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: jasmine.createSpy('get').and.returnValue(null)
        }
      }
    };

    await TestBed.configureTestingModule({
      imports: [
        TaskFormComponent,
        RouterTestingModule,
        NoopAnimationsModule,
        ReactiveFormsModule
      ],
      providers: [
        { provide: TaskService, useValue: taskServiceSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskFormComponent);
    component = fixture.componentInstance;
    mockTaskService = TestBed.inject(TaskService) as jasmine.SpyObj<TaskService>;
    mockSnackBar = TestBed.inject(MatSnackBar) as jasmine.SpyObj<MatSnackBar>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize in create mode when no task id', () => {
      mockActivatedRoute.snapshot.paramMap.get.and.returnValue(null);
      
      component.ngOnInit();
      
      expect(component.isEditMode).toBeFalse();
      expect(component.taskId).toBeNull();
    });

    it('should initialize in edit mode and load task when task id exists', () => {
      mockActivatedRoute.snapshot.paramMap.get.and.returnValue('1');
      mockTaskService.getTask.and.returnValue(of(mockTask));
      
      component.ngOnInit();
      
      expect(component.isEditMode).toBeTrue();
      expect(component.taskId).toBe('1');
      expect(mockTaskService.getTask).toHaveBeenCalledWith('1');
    });

    it('should handle error when loading task in edit mode', () => {
      mockActivatedRoute.snapshot.paramMap.get.and.returnValue('1');
      mockTaskService.getTask.and.returnValue(throwError(() => new Error('API Error')));
      
      component.ngOnInit();
      
      expect(component.error).toBe('Failed to load task. Please try again.');
      expect(component.loading).toBeFalse();
      expect(mockSnackBar.open).toHaveBeenCalledWith('Failed to load task', 'Close', { duration: 3000 });
    });
  });

  describe('form validation', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should create form with default values', () => {
      expect(component.taskForm.get('title')?.value).toBe('');
      expect(component.taskForm.get('description')?.value).toBe('');
      expect(component.taskForm.get('priority')?.value).toBe('medium');
    });

    it('should require title field', () => {
      const titleControl = component.taskForm.get('title');
      titleControl?.setValue('');
      
      expect(titleControl?.hasError('required')).toBeTrue();
      expect(component.taskForm.invalid).toBeTrue();
    });

    it('should validate title minimum length', () => {
      const titleControl = component.taskForm.get('title');
      titleControl?.setValue('ab');
      
      expect(titleControl?.hasError('minlength')).toBeTrue();
      expect(component.taskForm.invalid).toBeTrue();
    });

    it('should validate title maximum length', () => {
      const titleControl = component.taskForm.get('title');
      titleControl?.setValue('a'.repeat(101));
      
      expect(titleControl?.hasError('maxlength')).toBeTrue();
      expect(component.taskForm.invalid).toBeTrue();
    });

    it('should validate description maximum length', () => {
      const descriptionControl = component.taskForm.get('description');
      descriptionControl?.setValue('a'.repeat(501));
      
      expect(descriptionControl?.hasError('maxlength')).toBeTrue();
      expect(component.taskForm.invalid).toBeTrue();
    });

    it('should require priority field', () => {
      const priorityControl = component.taskForm.get('priority');
      priorityControl?.setValue('');
      
      expect(priorityControl?.hasError('required')).toBeTrue();
      expect(component.taskForm.invalid).toBeTrue();
    });

    it('should be valid with proper values', () => {
      component.taskForm.patchValue({
        title: 'Valid Task Title',
        description: 'Valid description',
        priority: 'high'
      });
      
      expect(component.taskForm.valid).toBeTrue();
    });
  });

  describe('onSubmit', () => {
    beforeEach(() => {
      component.ngOnInit();
      component.taskForm.patchValue({
        title: 'Test Task',
        description: 'Test Description',
        priority: 'high'
      });
    });

    it('should not submit if form is invalid', () => {
      component.taskForm.get('title')?.setValue('');
      
      component.onSubmit();
      
      expect(mockTaskService.createTask).not.toHaveBeenCalled();
      expect(mockTaskService.updateTask).not.toHaveBeenCalled();
    });

    it('should not submit if already submitting', () => {
      component.submitting = true;
      
      component.onSubmit();
      
      expect(mockTaskService.createTask).not.toHaveBeenCalled();
      expect(mockTaskService.updateTask).not.toHaveBeenCalled();
    });

    it('should create task in create mode', () => {
      component.isEditMode = false;
      mockTaskService.createTask.and.returnValue(of(mockTask));
      
      component.onSubmit();
      
      expect(mockTaskService.createTask).toHaveBeenCalledWith({
        title: 'Test Task',
        description: 'Test Description',
        priority: 'high'
      });
      expect(mockSnackBar.open).toHaveBeenCalledWith('Task created successfully', 'Close', { duration: 2000 });
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/tasks']);
    });

    it('should update task in edit mode', () => {
      component.isEditMode = true;
      component.taskId = '1';
      mockTaskService.updateTask.and.returnValue(of(mockTask));
      
      component.onSubmit();
      
      expect(mockTaskService.updateTask).toHaveBeenCalledWith('1', {
        title: 'Test Task',
        description: 'Test Description',
        priority: 'high'
      });
      expect(mockSnackBar.open).toHaveBeenCalledWith('Task updated successfully', 'Close', { duration: 2000 });
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/tasks']);
    });

    it('should handle error when creating task', () => {
      component.isEditMode = false;
      mockTaskService.createTask.and.returnValue(throwError(() => new Error('API Error')));
      
      component.onSubmit();
      
      expect(component.error).toBe('Failed to create task. Please try again.');
      expect(component.submitting).toBeFalse();
      expect(mockSnackBar.open).toHaveBeenCalledWith('Failed to create task', 'Close', { duration: 3000 });
    });

    it('should handle error when updating task', () => {
      component.isEditMode = true;
      component.taskId = '1';
      mockTaskService.updateTask.and.returnValue(throwError(() => new Error('API Error')));
      
      component.onSubmit();
      
      expect(component.error).toBe('Failed to update task. Please try again.');
      expect(component.submitting).toBeFalse();
      expect(mockSnackBar.open).toHaveBeenCalledWith('Failed to update task', 'Close', { duration: 3000 });
    });
  });

  describe('goBack', () => {
    it('should navigate back to tasks list', () => {
      component.goBack();
      
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/tasks']);
    });
  });

  describe('template rendering', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should display create mode header', () => {
      component.isEditMode = false;
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const header = compiled.querySelector('h2');
      expect(header?.textContent).toContain('Create New Task');
    });

    it('should display edit mode header', () => {
      component.isEditMode = true;
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const header = compiled.querySelector('h2');
      expect(header?.textContent).toContain('Edit Task');
    });

    it('should display form fields', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const titleField = compiled.querySelector('input[formControlName="title"]');
      const descriptionField = compiled.querySelector('textarea[formControlName="description"]');
      const priorityField = compiled.querySelector('mat-select[formControlName="priority"]');
      
      expect(titleField).toBeTruthy();
      expect(descriptionField).toBeTruthy();
      expect(priorityField).toBeTruthy();
    });

    it('should display loading spinner when loading', () => {
      component.loading = true;
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const spinner = compiled.querySelector('mat-spinner');
      expect(spinner).toBeTruthy();
    });

    it('should display error message when error occurs', () => {
      component.error = 'Test error message';
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const errorMessage = compiled.querySelector('.error-message');
      expect(errorMessage?.textContent).toContain('Test error message');
    });

    it('should disable submit button when form is invalid', () => {
      component.taskForm.get('title')?.setValue('');
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const submitButton = compiled.querySelector('button[type="submit"]') as HTMLButtonElement;
      expect(submitButton.disabled).toBeTrue();
    });

    it('should disable buttons when submitting', () => {
      component.submitting = true;
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const cancelButton = compiled.querySelector('button[type="button"]') as HTMLButtonElement;
      const submitButton = compiled.querySelector('button[type="submit"]') as HTMLButtonElement;
      
      expect(cancelButton.disabled).toBeTrue();
      expect(submitButton.disabled).toBeTrue();
    });
  });
});
