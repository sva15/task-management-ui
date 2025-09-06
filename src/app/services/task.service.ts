import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Task, TaskCreate, TaskUpdate, TaskStats } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly apiUrl = 'http://localhost:8000';
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  public tasks$ = this.tasksSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Get all tasks with optional filtering
   */
  getTasks(completed?: boolean, priority?: string): Observable<Task[]> {
    let params = new HttpParams();
    
    if (completed !== undefined) {
      params = params.set('completed', completed.toString());
    }
    
    if (priority) {
      params = params.set('priority', priority);
    }

    return this.http.get<Task[]>(`${this.apiUrl}/tasks`, { params })
      .pipe(
        tap(tasks => this.tasksSubject.next(tasks))
      );
  }

  /**
   * Get a specific task by ID
   */
  getTask(id: string): Observable<Task> {
    return this.http.get<Task>(`${this.apiUrl}/tasks/${id}`);
  }

  /**
   * Create a new task
   */
  createTask(task: TaskCreate): Observable<Task> {
    return this.http.post<Task>(`${this.apiUrl}/tasks`, task)
      .pipe(
        tap(() => this.refreshTasks())
      );
  }

  /**
   * Update an existing task
   */
  updateTask(id: string, updates: TaskUpdate): Observable<Task> {
    return this.http.put<Task>(`${this.apiUrl}/tasks/${id}`, updates)
      .pipe(
        tap(() => this.refreshTasks())
      );
  }

  /**
   * Delete a task
   */
  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/tasks/${id}`)
      .pipe(
        tap(() => this.refreshTasks())
      );
  }

  /**
   * Get task statistics
   */
  getTaskStats(): Observable<TaskStats> {
    return this.http.get<TaskStats>(`${this.apiUrl}/tasks/stats/summary`);
  }

  /**
   * Check API health
   */
  checkHealth(): Observable<{ status: string; timestamp: string }> {
    return this.http.get<{ status: string; timestamp: string }>(`${this.apiUrl}/health`);
  }

  /**
   * Refresh the tasks list
   */
  private refreshTasks(): void {
    this.getTasks().subscribe();
  }

  /**
   * Get current tasks from the subject
   */
  getCurrentTasks(): Task[] {
    return this.tasksSubject.value;
  }
}
