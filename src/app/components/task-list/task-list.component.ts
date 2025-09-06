import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';

import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatSelectModule,
    MatFormFieldModule,
    MatCheckboxModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="task-list-container">
      <div class="header">
        <h1>Task Management</h1>
        <div class="actions">
          <button mat-raised-button color="primary" routerLink="/tasks/new">
            <mat-icon>add</mat-icon>
            New Task
          </button>
          <button mat-raised-button color="accent" routerLink="/stats">
            <mat-icon>analytics</mat-icon>
            Statistics
          </button>
        </div>
      </div>

      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-label>Filter by Status</mat-label>
          <mat-select [(value)]="statusFilter" (selectionChange)="applyFilters()">
            <mat-option value="">All Tasks</mat-option>
            <mat-option value="pending">Pending</mat-option>
            <mat-option value="completed">Completed</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Filter by Priority</mat-label>
          <mat-select [(value)]="priorityFilter" (selectionChange)="applyFilters()">
            <mat-option value="">All Priorities</mat-option>
            <mat-option value="high">High</mat-option>
            <mat-option value="medium">Medium</mat-option>
            <mat-option value="low">Low</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <div class="loading-container" *ngIf="loading">
        <mat-spinner></mat-spinner>
      </div>

      <div class="error-message" *ngIf="error">
        {{ error }}
      </div>

      <div class="tasks-grid" *ngIf="!loading && !error">
        <mat-card *ngFor="let task of tasks; trackBy: trackByTaskId" class="task-card">
          <mat-card-header>
            <div class="task-header">
              <mat-checkbox 
                [checked]="task.completed" 
                (change)="toggleTaskCompletion(task)"
                [color]="'primary'">
              </mat-checkbox>
              <div class="task-title" [class.task-completed]="task.completed">
                {{ task.title }}
              </div>
              <mat-chip [class]="'priority-' + task.priority">
                {{ task.priority | titlecase }}
              </mat-chip>
            </div>
          </mat-card-header>

          <mat-card-content>
            <p *ngIf="task.description" class="task-description" [class.task-completed]="task.completed">
              {{ task.description }}
            </p>
            <div class="task-meta">
              <small>Created: {{ task.created_at | date:'short' }}</small>
              <small *ngIf="task.updated_at !== task.created_at">
                Updated: {{ task.updated_at | date:'short' }}
              </small>
            </div>
          </mat-card-content>

          <mat-card-actions>
            <button mat-button [routerLink]="['/tasks', task.id, 'edit']">
              <mat-icon>edit</mat-icon>
              Edit
            </button>
            <button mat-button color="warn" (click)="deleteTask(task)">
              <mat-icon>delete</mat-icon>
              Delete
            </button>
          </mat-card-actions>
        </mat-card>

        <div *ngIf="tasks.length === 0" class="no-tasks">
          <mat-icon>task_alt</mat-icon>
          <h3>No tasks found</h3>
          <p>Create your first task to get started!</p>
          <button mat-raised-button color="primary" routerLink="/tasks/new">
            <mat-icon>add</mat-icon>
            Create Task
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .task-list-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    .header h1 {
      margin: 0;
      color: #333;
    }

    .actions {
      display: flex;
      gap: 16px;
    }

    .filters {
      display: flex;
      gap: 20px;
      margin-bottom: 30px;
      flex-wrap: wrap;
    }

    .filters mat-form-field {
      min-width: 200px;
    }

    .tasks-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
    }

    .task-card {
      transition: transform 0.2s ease-in-out;
    }

    .task-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0,0,0,0.12);
    }

    .task-header {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
    }

    .task-title {
      flex: 1;
      font-weight: 500;
      font-size: 16px;
    }

    .task-description {
      margin: 16px 0;
      color: #666;
      line-height: 1.5;
    }

    .task-meta {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-top: 16px;
    }

    .task-meta small {
      color: #888;
      font-size: 12px;
    }

    .no-tasks {
      grid-column: 1 / -1;
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }

    .no-tasks mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 20px;
      color: #ccc;
    }

    .no-tasks h3 {
      margin: 20px 0 10px 0;
      color: #333;
    }

    .no-tasks p {
      margin-bottom: 30px;
    }

    @media (max-width: 768px) {
      .header {
        flex-direction: column;
        gap: 20px;
        text-align: center;
      }

      .actions {
        justify-content: center;
      }

      .filters {
        flex-direction: column;
      }

      .tasks-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class TaskListComponent implements OnInit, OnDestroy {
  tasks: Task[] = [];
  loading = false;
  error = '';
  statusFilter = '';
  priorityFilter = '';
  
  private destroy$ = new Subject<void>();

  constructor(
    private taskService: TaskService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTasks(): void {
    this.loading = true;
    this.error = '';

    const completed = this.statusFilter === 'completed' ? true : 
                     this.statusFilter === 'pending' ? false : undefined;

    this.taskService.getTasks(completed, this.priorityFilter || undefined)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (tasks) => {
          this.tasks = tasks;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading tasks:', error);
          this.error = 'Failed to load tasks. Please try again.';
          this.loading = false;
          this.snackBar.open('Failed to load tasks', 'Close', { duration: 3000 });
        }
      });
  }

  applyFilters(): void {
    this.loadTasks();
  }

  toggleTaskCompletion(task: Task): void {
    const updates = { completed: !task.completed };
    
    this.taskService.updateTask(task.id, updates)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open(
            `Task ${updates.completed ? 'completed' : 'reopened'}`, 
            'Close', 
            { duration: 2000 }
          );
          this.loadTasks();
        },
        error: (error) => {
          console.error('Error updating task:', error);
          this.snackBar.open('Failed to update task', 'Close', { duration: 3000 });
        }
      });
  }

  deleteTask(task: Task): void {
    if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
      this.taskService.deleteTask(task.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.snackBar.open('Task deleted successfully', 'Close', { duration: 2000 });
            this.loadTasks();
          },
          error: (error) => {
            console.error('Error deleting task:', error);
            this.snackBar.open('Failed to delete task', 'Close', { duration: 3000 });
          }
        });
    }
  }

  trackByTaskId(index: number, task: Task): string {
    return task.id;
  }
}
