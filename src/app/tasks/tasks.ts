import { Component, OnInit } from '@angular/core';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';
import { DatePipe } from '@angular/common';

import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-tasks',
  imports: [
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    DatePipe,
    MatCardModule
  ],
  providers: [
    provideNativeDateAdapter()
  ],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {

  tasks: Task[] = [];
  newTask: Task = {};
  isProcessing = false;

  constructor(
    private tasksService: TasksService
  ) {
  }

  ngOnInit(): void {
    this.tasksService.index().subscribe((tasks: Task[]) => {
      this.tasks = tasks;
    });
  }

  canAddTask(): boolean {
    return !!this.newTask.title?.trim();
  }

  canArchiveCompleted(): boolean {
    return this.tasks.some(task => task.completed === true);
  }

  addTask(): void {

    if (!this.canAddTask()) {
      return;
    }

    this.newTask.completed = false;
    this.newTask.archived = false;

    this.tasks.unshift(this.newTask);

    this.tasksService.post(this.newTask).subscribe(() => {
      this.newTask = {};
      this.ngOnInit();
    });

  }

  handleChange(task: Task): void {

    this.tasksService.put(task).subscribe({

      error: err => {
        alert(err);
        this.ngOnInit();
      }

    });

  }

  archiveCompleted(): void {

    if (!this.canArchiveCompleted()) {
      return;
    }

    const observables: Observable<any>[] = [];

    for (const task of this.tasks) {

      if (!task.completed) {
        continue;
      }

      task.archived = true;

      observables.push(
        this.tasksService.put(task)
      );

    }

    forkJoin(observables).subscribe(() => {
      this.ngOnInit();
    });

  }
}
