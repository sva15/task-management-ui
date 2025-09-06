import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { Task, TaskCreate, TaskUpdate, TaskStats } from '../models/task.model';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;
  const apiUrl = 'http://localhost:8000';

  const mockTask: Task = {
    id: '1',
    title: 'Test Task',
    description: 'Test Description',
    priority: 'medium',
    completed: false,
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-01-01T00:00:00Z'
  };

  const mockTasks: Task[] = [mockTask];

  const mockStats: TaskStats = {
    total_tasks: 5,
    completed_tasks: 2,
    pending_tasks: 3,
    high_priority: 1,
    medium_priority: 2,
    low_priority: 2
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskService]
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getTasks', () => {
    it('should fetch all tasks', () => {
      service.getTasks().subscribe(tasks => {
        expect(tasks).toEqual(mockTasks);
      });

      const req = httpMock.expectOne(`${apiUrl}/tasks`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTasks);
    });

    it('should fetch tasks with completed filter', () => {
      service.getTasks(true).subscribe(tasks => {
        expect(tasks).toEqual(mockTasks);
      });

      const req = httpMock.expectOne(`${apiUrl}/tasks?completed=true`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTasks);
    });

    it('should fetch tasks with priority filter', () => {
      service.getTasks(undefined, 'high').subscribe(tasks => {
        expect(tasks).toEqual(mockTasks);
      });

      const req = httpMock.expectOne(`${apiUrl}/tasks?priority=high`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTasks);
    });

    it('should fetch tasks with both filters', () => {
      service.getTasks(false, 'medium').subscribe(tasks => {
        expect(tasks).toEqual(mockTasks);
      });

      const req = httpMock.expectOne(`${apiUrl}/tasks?completed=false&priority=medium`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTasks);
    });

    it('should update tasks subject on successful fetch', () => {
      let receivedTasks: Task[] = [];
      service.tasks$.subscribe(tasks => receivedTasks = tasks);

      service.getTasks().subscribe();

      const req = httpMock.expectOne(`${apiUrl}/tasks`);
      req.flush(mockTasks);

      expect(receivedTasks).toEqual(mockTasks);
    });
  });

  describe('getTask', () => {
    it('should fetch a specific task', () => {
      service.getTask('1').subscribe(task => {
        expect(task).toEqual(mockTask);
      });

      const req = httpMock.expectOne(`${apiUrl}/tasks/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTask);
    });
  });

  describe('createTask', () => {
    it('should create a new task', () => {
      const newTask: TaskCreate = {
        title: 'New Task',
        description: 'New Description',
        priority: 'high'
      };

      service.createTask(newTask).subscribe(task => {
        expect(task).toEqual(mockTask);
      });

      const createReq = httpMock.expectOne(`${apiUrl}/tasks`);
      expect(createReq.request.method).toBe('POST');
      expect(createReq.request.body).toEqual(newTask);
      createReq.flush(mockTask);

      // Should trigger refresh
      const refreshReq = httpMock.expectOne(`${apiUrl}/tasks`);
      expect(refreshReq.request.method).toBe('GET');
      refreshReq.flush(mockTasks);
    });
  });

  describe('updateTask', () => {
    it('should update an existing task', () => {
      const updates: TaskUpdate = {
        title: 'Updated Task',
        completed: true
      };

      service.updateTask('1', updates).subscribe(task => {
        expect(task).toEqual(mockTask);
      });

      const updateReq = httpMock.expectOne(`${apiUrl}/tasks/1`);
      expect(updateReq.request.method).toBe('PUT');
      expect(updateReq.request.body).toEqual(updates);
      updateReq.flush(mockTask);

      // Should trigger refresh
      const refreshReq = httpMock.expectOne(`${apiUrl}/tasks`);
      expect(refreshReq.request.method).toBe('GET');
      refreshReq.flush(mockTasks);
    });
  });

  describe('deleteTask', () => {
    it('should delete a task', () => {
      service.deleteTask('1').subscribe();

      const deleteReq = httpMock.expectOne(`${apiUrl}/tasks/1`);
      expect(deleteReq.request.method).toBe('DELETE');
      deleteReq.flush(null);

      // Should trigger refresh
      const refreshReq = httpMock.expectOne(`${apiUrl}/tasks`);
      expect(refreshReq.request.method).toBe('GET');
      refreshReq.flush(mockTasks);
    });
  });

  describe('getTaskStats', () => {
    it('should fetch task statistics', () => {
      service.getTaskStats().subscribe(stats => {
        expect(stats).toEqual(mockStats);
      });

      const req = httpMock.expectOne(`${apiUrl}/tasks/stats/summary`);
      expect(req.request.method).toBe('GET');
      req.flush(mockStats);
    });
  });

  describe('checkHealth', () => {
    it('should check API health', () => {
      const healthResponse = { status: 'healthy', timestamp: '2023-01-01T00:00:00Z' };

      service.checkHealth().subscribe(health => {
        expect(health).toEqual(healthResponse);
      });

      const req = httpMock.expectOne(`${apiUrl}/health`);
      expect(req.request.method).toBe('GET');
      req.flush(healthResponse);
    });
  });

  describe('getCurrentTasks', () => {
    it('should return current tasks from subject', () => {
      // First set some tasks
      service.getTasks().subscribe();
      const req = httpMock.expectOne(`${apiUrl}/tasks`);
      req.flush(mockTasks);

      const currentTasks = service.getCurrentTasks();
      expect(currentTasks).toEqual(mockTasks);
    });

    it('should return empty array initially', () => {
      const currentTasks = service.getCurrentTasks();
      expect(currentTasks).toEqual([]);
    });
  });
});
