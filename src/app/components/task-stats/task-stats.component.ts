import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatGridListModule } from '@angular/material/grid-list';

import { TaskService } from '../../services/task.service';
import { TaskStats } from '../../models/task.model';

@Component({
  selector: 'app-task-stats',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatGridListModule
  ],
  template: `
    <div class="stats-container">
      <div class="header">
        <button mat-icon-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>Task Statistics</h1>
      </div>

      <div class="loading-container" *ngIf="loading">
        <mat-spinner></mat-spinner>
      </div>

      <div class="error-message" *ngIf="error">
        {{ error }}
      </div>

      <div class="stats-grid" *ngIf="!loading && !error && stats">
        <mat-card class="stat-card total-tasks">
          <mat-card-content>
            <div class="stat-content">
              <mat-icon class="stat-icon">task_alt</mat-icon>
              <div class="stat-info">
                <div class="stat-number">{{ stats.total_tasks }}</div>
                <div class="stat-label">Total Tasks</div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card completed-tasks">
          <mat-card-content>
            <div class="stat-content">
              <mat-icon class="stat-icon">check_circle</mat-icon>
              <div class="stat-info">
                <div class="stat-number">{{ stats.completed_tasks }}</div>
                <div class="stat-label">Completed</div>
                <div class="stat-percentage" *ngIf="stats.total_tasks > 0">
                  {{ getPercentage(stats.completed_tasks, stats.total_tasks) }}%
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card pending-tasks">
          <mat-card-content>
            <div class="stat-content">
              <mat-icon class="stat-icon">pending</mat-icon>
              <div class="stat-info">
                <div class="stat-number">{{ stats.pending_tasks }}</div>
                <div class="stat-label">Pending</div>
                <div class="stat-percentage" *ngIf="stats.total_tasks > 0">
                  {{ getPercentage(stats.pending_tasks, stats.total_tasks) }}%
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card high-priority">
          <mat-card-content>
            <div class="stat-content">
              <mat-icon class="stat-icon">priority_high</mat-icon>
              <div class="stat-info">
                <div class="stat-number">{{ stats.high_priority }}</div>
                <div class="stat-label">High Priority</div>
                <div class="stat-percentage" *ngIf="stats.total_tasks > 0">
                  {{ getPercentage(stats.high_priority, stats.total_tasks) }}%
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card medium-priority">
          <mat-card-content>
            <div class="stat-content">
              <mat-icon class="stat-icon">remove</mat-icon>
              <div class="stat-info">
                <div class="stat-number">{{ stats.medium_priority }}</div>
                <div class="stat-label">Medium Priority</div>
                <div class="stat-percentage" *ngIf="stats.total_tasks > 0">
                  {{ getPercentage(stats.medium_priority, stats.total_tasks) }}%
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card low-priority">
          <mat-card-content>
            <div class="stat-content">
              <mat-icon class="stat-icon">keyboard_arrow_down</mat-icon>
              <div class="stat-info">
                <div class="stat-number">{{ stats.low_priority }}</div>
                <div class="stat-label">Low Priority</div>
                <div class="stat-percentage" *ngIf="stats.total_tasks > 0">
                  {{ getPercentage(stats.low_priority, stats.total_tasks) }}%
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="actions" *ngIf="!loading && !error">
        <button mat-raised-button color="primary" (click)="goBack()">
          <mat-icon>list</mat-icon>
          Back to Tasks
        </button>
        <button mat-raised-button color="accent" (click)="refreshStats()">
          <mat-icon>refresh</mat-icon>
          Refresh
        </button>
      </div>
    </div>
  `,
  styles: [`
    .stats-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 30px;
    }

    .header h1 {
      margin: 0;
      color: #333;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .stat-card {
      transition: transform 0.2s ease-in-out;
    }

    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0,0,0,0.12);
    }

    .stat-content {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 16px;
    }

    .stat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
    }

    .stat-info {
      flex: 1;
    }

    .stat-number {
      font-size: 32px;
      font-weight: bold;
      line-height: 1;
      margin-bottom: 4px;
    }

    .stat-label {
      font-size: 16px;
      color: #666;
      margin-bottom: 4px;
    }

    .stat-percentage {
      font-size: 14px;
      color: #888;
      font-weight: 500;
    }

    /* Card-specific colors */
    .total-tasks .stat-icon {
      color: #2196f3;
    }

    .total-tasks .stat-number {
      color: #2196f3;
    }

    .completed-tasks .stat-icon {
      color: #4caf50;
    }

    .completed-tasks .stat-number {
      color: #4caf50;
    }

    .pending-tasks .stat-icon {
      color: #ff9800;
    }

    .pending-tasks .stat-number {
      color: #ff9800;
    }

    .high-priority .stat-icon {
      color: #f44336;
    }

    .high-priority .stat-number {
      color: #f44336;
    }

    .medium-priority .stat-icon {
      color: #ff9800;
    }

    .medium-priority .stat-number {
      color: #ff9800;
    }

    .low-priority .stat-icon {
      color: #4caf50;
    }

    .low-priority .stat-number {
      color: #4caf50;
    }

    .actions {
      display: flex;
      justify-content: center;
      gap: 16px;
      margin-top: 30px;
    }

    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 200px;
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
      .stats-grid {
        grid-template-columns: 1fr;
      }

      .actions {
        flex-direction: column;
      }

      .actions button {
        width: 100%;
      }

      .stat-content {
        padding: 12px;
      }

      .stat-icon {
        font-size: 36px;
        width: 36px;
        height: 36px;
      }

      .stat-number {
        font-size: 24px;
      }
    }
  `]
})
export class TaskStatsComponent implements OnInit, OnDestroy {
  stats: TaskStats | null = null;
  loading = false;
  error = '';
  
  private destroy$ = new Subject<void>();

  constructor(
    private taskService: TaskService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadStats();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadStats(): void {
    this.loading = true;
    this.error = '';

    this.taskService.getTaskStats()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (stats) => {
          this.stats = stats;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading stats:', error);
          this.error = 'Failed to load statistics. Please try again.';
          this.loading = false;
        }
      });
  }

  refreshStats(): void {
    this.loadStats();
  }

  getPercentage(value: number, total: number): number {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
  }

  goBack(): void {
    this.router.navigate(['/tasks']);
  }
}
