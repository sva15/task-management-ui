import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of, throwError } from 'rxjs';

import { TaskListComponent } from './task-list.component';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task.model';

describe('TaskListComponent', () => {
  let component: TaskListComponent;
  let fixture: ComponentFixture<TaskListComponent>;
  let mockTaskService: jasmine.SpyObj<TaskService>;
  let mockSnackBar: jasmine.SpyObj<MatSnackBar>;

  const mockTasks: Task[] = [
    {
      id: '1',
      title: 'Test Task 1',
      description: 'Description 1',
      priority: 'high',
      completed: false,
      created_at: '2023-01-01T00:00:00Z',
      updated_at: '2023-01-01T00:00:00Z'
    },
    {
      id: '2',
      title: 'Test Task 2',
      description: 'Description 2',
      priority: 'medium',
      completed: true,
      created_at: '2023-01-02T00:00:00Z',
      updated_at: '2023-01-02T00:00:00Z'
    }
  ];

  beforeEach(async () => {
    const taskServiceSpy = jasmine.createSpyObj('TaskService', [
      'getTasks', 'updateTask', 'deleteTask'
    ]);
    const snackBarSpy = jasmine.createSpyObj('MatSnackBar', ['open']);

    await TestBed.configureTestingModule({
      imports: [
        TaskListComponent,
        RouterTestingModule,
        NoopAnimationsModule
      ],
      providers: [
        { provide: TaskService, useValue: taskServiceSpy },
        { provide: MatSnackBar, useValue: snackBarSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskListComponent);
    component = fixture.componentInstance;
    mockTaskService = TestBed.inject(TaskService) as jasmine.SpyObj<TaskService>;
    mockSnackBar = TestBed.inject(MatSnackBar) as jasmine.SpyObj<MatSnackBar>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should load tasks on init', () => {
      mockTaskService.getTasks.and.returnValue(of(mockTasks));
      
      component.ngOnInit();
      
      expect(mockTaskService.getTasks).toHaveBeenCalled();
      expect(component.tasks).toEqual(mockTasks);
      expect(component.loading).toBeFalse();
    });

    it('should handle error when loading tasks', () => {
      mockTaskService.getTasks.and.returnValue(throwError(() => new Error('API Error')));
      
      component.ngOnInit();
      
      expect(component.error).toBe('Failed to load tasks. Please try again.');
      expect(component.loading).toBeFalse();
      expect(mockSnackBar.open).toHaveBeenCalledWith('Failed to load tasks', 'Close', { duration: 3000 });
    });
  });

  describe('loadTasks', () => {
    it('should load tasks with no filters', () => {
      mockTaskService.getTasks.and.returnValue(of(mockTasks));
      component.statusFilter = '';
      component.priorityFilter = '';
      
      component.loadTasks();
      
      expect(mockTaskService.getTasks).toHaveBeenCalledWith(undefined, undefined);
      expect(component.tasks).toEqual(mockTasks);
    });

    it('should load tasks with completed filter', () => {
      mockTaskService.getTasks.and.returnValue(of(mockTasks));
      component.statusFilter = 'completed';
      component.priorityFilter = '';
      
      component.loadTasks();
      
      expect(mockTaskService.getTasks).toHaveBeenCalledWith(true, undefined);
    });

    it('should load tasks with pending filter', () => {
      mockTaskService.getTasks.and.returnValue(of(mockTasks));
      component.statusFilter = 'pending';
      component.priorityFilter = '';
      
      component.loadTasks();
      
      expect(mockTaskService.getTasks).toHaveBeenCalledWith(false, undefined);
    });

    it('should load tasks with priority filter', () => {
      mockTaskService.getTasks.and.returnValue(of(mockTasks));
      component.statusFilter = '';
      component.priorityFilter = 'high';
      
      component.loadTasks();
      
      expect(mockTaskService.getTasks).toHaveBeenCalledWith(undefined, 'high');
    });
  });

  describe('applyFilters', () => {
    it('should call loadTasks when filters are applied', () => {
      spyOn(component, 'loadTasks');
      
      component.applyFilters();
      
      expect(component.loadTasks).toHaveBeenCalled();
    });
  });

  describe('toggleTaskCompletion', () => {
    it('should toggle task completion status', () => {
      const task = mockTasks[0];
      const updatedTask = { ...task, completed: true };
      mockTaskService.updateTask.and.returnValue(of(updatedTask));
      mockTaskService.getTasks.and.returnValue(of([updatedTask]));
      
      component.toggleTaskCompletion(task);
      
      expect(mockTaskService.updateTask).toHaveBeenCalledWith(task.id, { completed: true });
      expect(mockSnackBar.open).toHaveBeenCalledWith('Task completed', 'Close', { duration: 2000 });
    });

    it('should handle error when toggling task completion', () => {
      const task = mockTasks[0];
      mockTaskService.updateTask.and.returnValue(throwError(() => new Error('API Error')));
      
      component.toggleTaskCompletion(task);
      
      expect(mockSnackBar.open).toHaveBeenCalledWith('Failed to update task', 'Close', { duration: 3000 });
    });
  });

  describe('deleteTask', () => {
    it('should delete task when confirmed', () => {
      const task = mockTasks[0];
      spyOn(window, 'confirm').and.returnValue(true);
      mockTaskService.deleteTask.and.returnValue(of(undefined));
      mockTaskService.getTasks.and.returnValue(of([]));
      
      component.deleteTask(task);
      
      expect(window.confirm).toHaveBeenCalledWith(`Are you sure you want to delete "${task.title}"?`);
      expect(mockTaskService.deleteTask).toHaveBeenCalledWith(task.id);
      expect(mockSnackBar.open).toHaveBeenCalledWith('Task deleted successfully', 'Close', { duration: 2000 });
    });

    it('should not delete task when not confirmed', () => {
      const task = mockTasks[0];
      spyOn(window, 'confirm').and.returnValue(false);
      
      component.deleteTask(task);
      
      expect(mockTaskService.deleteTask).not.toHaveBeenCalled();
    });

    it('should handle error when deleting task', () => {
      const task = mockTasks[0];
      spyOn(window, 'confirm').and.returnValue(true);
      mockTaskService.deleteTask.and.returnValue(throwError(() => new Error('API Error')));
      
      component.deleteTask(task);
      
      expect(mockSnackBar.open).toHaveBeenCalledWith('Failed to delete task', 'Close', { duration: 3000 });
    });
  });

  describe('trackByTaskId', () => {
    it('should return task id for tracking', () => {
      const task = mockTasks[0];
      
      const result = component.trackByTaskId(0, task);
      
      expect(result).toBe(task.id);
    });
  });

  describe('template rendering', () => {
    beforeEach(() => {
      mockTaskService.getTasks.and.returnValue(of(mockTasks));
      fixture.detectChanges();
    });

    it('should display task list header', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const header = compiled.querySelector('h1');
      expect(header?.textContent).toContain('Task Management');
    });

    it('should display new task button', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const newTaskButton = compiled.querySelector('button[routerLink="/tasks/new"]');
      expect(newTaskButton).toBeTruthy();
      expect(newTaskButton?.textContent).toContain('New Task');
    });

    it('should display statistics button', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const statsButton = compiled.querySelector('button[routerLink="/stats"]');
      expect(statsButton).toBeTruthy();
      expect(statsButton?.textContent).toContain('Statistics');
    });

    it('should display filter dropdowns', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const statusFilter = compiled.querySelector('mat-select');
      expect(statusFilter).toBeTruthy();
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
      component.loading = false;
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const errorMessage = compiled.querySelector('.error-message');
      expect(errorMessage?.textContent).toContain('Test error message');
    });

    it('should display no tasks message when tasks array is empty', () => {
      component.tasks = [];
      component.loading = false;
      component.error = '';
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const noTasksMessage = compiled.querySelector('.no-tasks h3');
      expect(noTasksMessage?.textContent).toContain('No tasks found');
    });
  });
});
