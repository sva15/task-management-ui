import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { TaskService } from '../../services/task.service';
import { Task, TaskCreate, TaskUpdate } from '../../models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="task-form-container">
      <mat-card>
        <mat-card-header>
          <div class="form-header">
            <button mat-icon-button (click)="goBack()">
              <mat-icon>arrow_back</mat-icon>
            </button>
            <h2>{{ isEditMode ? 'Edit Task' : 'Create New Task' }}</h2>
          </div>
        </mat-card-header>

        <mat-card-content>
          <div class="loading-container" *ngIf="loading">
            <mat-spinner></mat-spinner>
          </div>

          <div class="error-message" *ngIf="error">
            {{ error }}
          </div>

          <form [formGroup]="taskForm" (ngSubmit)="onSubmit()" *ngIf="!loading">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Task Title</mat-label>
              <input matInput formControlName="title" placeholder="Enter task title">
              <mat-error *ngIf="taskForm.get('title')?.hasError('required')">
                Title is required
              </mat-error>
              <mat-error *ngIf="taskForm.get('title')?.hasError('minlength')">
                Title must be at least 3 characters long
              </mat-error>
              <mat-error *ngIf="taskForm.get('title')?.hasError('maxlength')">
                Title cannot exceed 100 characters
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description (Optional)</mat-label>
              <textarea 
                matInput 
                formControlName="description" 
                placeholder="Enter task description"
                rows="4">
              </textarea>
              <mat-error *ngIf="taskForm.get('description')?.hasError('maxlength')">
                Description cannot exceed 500 characters
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Priority</mat-label>
              <mat-select formControlName="priority">
                <mat-option value="low">
                  <span class="priority-option priority-low">Low Priority</span>
                </mat-option>
                <mat-option value="medium">
                  <span class="priority-option priority-medium">Medium Priority</span>
                </mat-option>
                <mat-option value="high">
                  <span class="priority-option priority-high">High Priority</span>
                </mat-option>
              </mat-select>
              <mat-error *ngIf="taskForm.get('priority')?.hasError('required')">
                Priority is required
              </mat-error>
            </mat-form-field>

            <div class="form-actions">
              <button 
                type="button" 
                mat-button 
                (click)="goBack()"
                [disabled]="submitting">
                Cancel
              </button>
              <button 
                type="submit" 
                mat-raised-button 
                color="primary"
                [disabled]="taskForm.invalid || submitting">
                <mat-icon *ngIf="submitting">hourglass_empty</mat-icon>
                <mat-icon *ngIf="!submitting">{{ isEditMode ? 'update' : 'add' }}</mat-icon>
                {{ submitting ? 'Saving...' : (isEditMode ? 'Update Task' : 'Create Task') }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .task-form-container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }

    .form-header {
      display: flex;
      align-items: center;
      gap: 16px;
      width: 100%;
    }

    .form-header h2 {
      margin: 0;
      color: #333;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 16px;
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid #e0e0e0;
    }

    .priority-option {
      display: flex;
      align-items: center;
      font-weight: 500;
    }

    .priority-option.priority-high {
      color: #f44336;
    }

    .priority-option.priority-medium {
      color: #ff9800;
    }

    .priority-option.priority-low {
      color: #4caf50;
    }

    mat-form-field {
      margin-bottom: 16px;
    }

    .loading-container {
      display: flex;
      justify-content: center;
      padding: 40px;
    }

    .error-message {
      color: #f44336;
      margin: 16px 0;
      text-align: center;
      padding: 16px;
      background-color: #ffebee;
      border-radius: 4px;
    }

    @media (max-width: 768px) {
      .task-form-container {
        padding: 10px;
      }

      .form-actions {
        flex-direction: column-reverse;
      }

      .form-actions button {
        width: 100%;
      }
    }
  `]
})
export class TaskFormComponent implements OnInit, OnDestroy {
  taskForm: FormGroup;
  isEditMode = false;
  taskId: string | null = null;
  loading = false;
  submitting = false;
  error = '';
  
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {
    this.taskForm = this.createForm();
  }

  ngOnInit(): void {
    this.taskId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.taskId;

    if (this.isEditMode && this.taskId) {
      this.loadTask(this.taskId);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      title: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100)
      ]],
      description: ['', [
        Validators.maxLength(500)
      ]],
      priority: ['medium', [Validators.required]]
    });
  }

  private loadTask(id: string): void {
    this.loading = true;
    this.error = '';

    this.taskService.getTask(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (task: Task) => {
          this.taskForm.patchValue({
            title: task.title,
            description: task.description || '',
            priority: task.priority
          });
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading task:', error);
          this.error = 'Failed to load task. Please try again.';
          this.loading = false;
          this.snackBar.open('Failed to load task', 'Close', { duration: 3000 });
        }
      });
  }

  onSubmit(): void {
    if (this.taskForm.valid && !this.submitting) {
      this.submitting = true;
      this.error = '';

      const formValue = this.taskForm.value;
      
      if (this.isEditMode && this.taskId) {
        this.updateTask(this.taskId, formValue);
      } else {
        this.createTask(formValue);
      }
    }
  }

  private createTask(taskData: TaskCreate): void {
    this.taskService.createTask(taskData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open('Task created successfully', 'Close', { duration: 2000 });
          this.router.navigate(['/tasks']);
        },
        error: (error) => {
          console.error('Error creating task:', error);
          this.error = 'Failed to create task. Please try again.';
          this.submitting = false;
          this.snackBar.open('Failed to create task', 'Close', { duration: 3000 });
        }
      });
  }

  private updateTask(id: string, taskData: TaskUpdate): void {
    this.taskService.updateTask(id, taskData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open('Task updated successfully', 'Close', { duration: 2000 });
          this.router.navigate(['/tasks']);
        },
        error: (error) => {
          console.error('Error updating task:', error);
          this.error = 'Failed to update task. Please try again.';
          this.submitting = false;
          this.snackBar.open('Failed to update task', 'Close', { duration: 3000 });
        }
      });
  }

  goBack(): void {
    this.router.navigate(['/tasks']);
  }
}
