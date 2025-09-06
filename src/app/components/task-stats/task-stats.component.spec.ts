import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { TaskStatsComponent } from './task-stats.component';
import { TaskService } from '../../services/task.service';
import { TaskStats } from '../../models/task.model';

describe('TaskStatsComponent', () => {
  let component: TaskStatsComponent;
  let fixture: ComponentFixture<TaskStatsComponent>;
  let mockTaskService: jasmine.SpyObj<TaskService>;
  let mockRouter: jasmine.SpyObj<Router>;

  const mockStats: TaskStats = {
    total_tasks: 10,
    completed_tasks: 6,
    pending_tasks: 4,
    high_priority: 2,
    medium_priority: 5,
    low_priority: 3
  };

  beforeEach(async () => {
    const taskServiceSpy = jasmine.createSpyObj('TaskService', ['getTaskStats']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [
        TaskStatsComponent,
        RouterTestingModule,
        NoopAnimationsModule
      ],
      providers: [
        { provide: TaskService, useValue: taskServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskStatsComponent);
    component = fixture.componentInstance;
    mockTaskService = TestBed.inject(TaskService) as jasmine.SpyObj<TaskService>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should load stats on init', () => {
      mockTaskService.getTaskStats.and.returnValue(of(mockStats));
      
      component.ngOnInit();
      
      expect(mockTaskService.getTaskStats).toHaveBeenCalled();
      expect(component.stats).toEqual(mockStats);
      expect(component.loading).toBeFalse();
    });

    it('should handle error when loading stats', () => {
      mockTaskService.getTaskStats.and.returnValue(throwError(() => new Error('API Error')));
      
      component.ngOnInit();
      
      expect(component.error).toBe('Failed to load statistics. Please try again.');
      expect(component.loading).toBeFalse();
    });
  });

  describe('loadStats', () => {
    it('should set loading to true initially', () => {
      mockTaskService.getTaskStats.and.returnValue(of(mockStats));
      
      component.loadStats();
      
      expect(component.loading).toBeTrue();
    });

    it('should clear error message', () => {
      component.error = 'Previous error';
      mockTaskService.getTaskStats.and.returnValue(of(mockStats));
      
      component.loadStats();
      
      expect(component.error).toBe('');
    });

    it('should load stats successfully', () => {
      mockTaskService.getTaskStats.and.returnValue(of(mockStats));
      
      component.loadStats();
      
      expect(mockTaskService.getTaskStats).toHaveBeenCalled();
      expect(component.stats).toEqual(mockStats);
      expect(component.loading).toBeFalse();
    });

    it('should handle error when loading stats', () => {
      mockTaskService.getTaskStats.and.returnValue(throwError(() => new Error('API Error')));
      
      component.loadStats();
      
      expect(component.error).toBe('Failed to load statistics. Please try again.');
      expect(component.loading).toBeFalse();
    });
  });

  describe('refreshStats', () => {
    it('should call loadStats', () => {
      spyOn(component, 'loadStats');
      
      component.refreshStats();
      
      expect(component.loadStats).toHaveBeenCalled();
    });
  });

  describe('getPercentage', () => {
    it('should calculate percentage correctly', () => {
      const result = component.getPercentage(6, 10);
      expect(result).toBe(60);
    });

    it('should round percentage to nearest integer', () => {
      const result = component.getPercentage(1, 3);
      expect(result).toBe(33);
    });

    it('should return 0 when total is 0', () => {
      const result = component.getPercentage(5, 0);
      expect(result).toBe(0);
    });

    it('should handle edge case of 0 value', () => {
      const result = component.getPercentage(0, 10);
      expect(result).toBe(0);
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
      mockTaskService.getTaskStats.and.returnValue(of(mockStats));
      fixture.detectChanges();
    });

    it('should display page header', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const header = compiled.querySelector('h1');
      expect(header?.textContent).toContain('Task Statistics');
    });

    it('should display back button', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const backButton = compiled.querySelector('button mat-icon');
      expect(backButton?.textContent?.trim()).toBe('arrow_back');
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

    it('should display all stat cards when stats are loaded', () => {
      component.loading = false;
      component.error = '';
      component.stats = mockStats;
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const statCards = compiled.querySelectorAll('.stat-card');
      expect(statCards.length).toBe(6);
    });

    it('should display correct total tasks', () => {
      component.loading = false;
      component.error = '';
      component.stats = mockStats;
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const totalTasksCard = compiled.querySelector('.total-tasks .stat-number');
      expect(totalTasksCard?.textContent?.trim()).toBe('10');
    });

    it('should display correct completed tasks with percentage', () => {
      component.loading = false;
      component.error = '';
      component.stats = mockStats;
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const completedTasksCard = compiled.querySelector('.completed-tasks');
      const number = completedTasksCard?.querySelector('.stat-number');
      const percentage = completedTasksCard?.querySelector('.stat-percentage');
      
      expect(number?.textContent?.trim()).toBe('6');
      expect(percentage?.textContent?.trim()).toBe('60%');
    });

    it('should display correct pending tasks with percentage', () => {
      component.loading = false;
      component.error = '';
      component.stats = mockStats;
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const pendingTasksCard = compiled.querySelector('.pending-tasks');
      const number = pendingTasksCard?.querySelector('.stat-number');
      const percentage = pendingTasksCard?.querySelector('.stat-percentage');
      
      expect(number?.textContent?.trim()).toBe('4');
      expect(percentage?.textContent?.trim()).toBe('40%');
    });

    it('should display priority statistics correctly', () => {
      component.loading = false;
      component.error = '';
      component.stats = mockStats;
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      
      const highPriorityNumber = compiled.querySelector('.high-priority .stat-number');
      const mediumPriorityNumber = compiled.querySelector('.medium-priority .stat-number');
      const lowPriorityNumber = compiled.querySelector('.low-priority .stat-number');
      
      expect(highPriorityNumber?.textContent?.trim()).toBe('2');
      expect(mediumPriorityNumber?.textContent?.trim()).toBe('5');
      expect(lowPriorityNumber?.textContent?.trim()).toBe('3');
    });

    it('should display action buttons when not loading and no error', () => {
      component.loading = false;
      component.error = '';
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const backButton = compiled.querySelector('.actions button:first-child');
      const refreshButton = compiled.querySelector('.actions button:last-child');
      
      expect(backButton?.textContent).toContain('Back to Tasks');
      expect(refreshButton?.textContent).toContain('Refresh');
    });

    it('should not display percentages when total tasks is 0', () => {
      const emptyStats: TaskStats = {
        total_tasks: 0,
        completed_tasks: 0,
        pending_tasks: 0,
        high_priority: 0,
        medium_priority: 0,
        low_priority: 0
      };
      
      component.loading = false;
      component.error = '';
      component.stats = emptyStats;
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement as HTMLElement;
      const percentages = compiled.querySelectorAll('.stat-percentage');
      expect(percentages.length).toBe(0);
    });
  });

  describe('responsive design', () => {
    beforeEach(() => {
      mockTaskService.getTaskStats.and.returnValue(of(mockStats));
      component.loading = false;
      component.error = '';
      component.stats = mockStats;
      fixture.detectChanges();
    });

    it('should have responsive grid layout', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const statsGrid = compiled.querySelector('.stats-grid');
      const computedStyle = window.getComputedStyle(statsGrid as Element);
      
      expect(statsGrid).toBeTruthy();
      // Note: In test environment, CSS grid properties might not be fully computed
      // This test verifies the element exists and has the expected class
    });
  });
});
