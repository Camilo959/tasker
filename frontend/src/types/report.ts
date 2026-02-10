// types/report.ts
export interface TimeReportByUser {
  userId: number;
  userName: string;
  userEmail: string;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  pendingTasks: number;
  totalHours: number;
  averageHoursPerTask: number;
  taskDetails: TaskDetail[];
}

export interface TaskDetail {
  taskId: number;
  title: string;
  status: string;
  hoursSpent: number;
  department: string | null;
}

export interface TimeReportByDepartment {
  departmentId: number;
  departmentName: string;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  pendingTasks: number;
  totalHours: number;
  employeeCount: number;
  averageHoursPerTask: number;
}

export interface GeneralTimeReport {
  totalEmployees: number;
  totalTasks: number;
  totalHours: number;
  averageHoursPerEmployee: number;
  employees: EmployeeSummary[];
}

export interface EmployeeSummary {
  userId: number;
  userName: string;
  userEmail: string;
  totalTasks: number;
  completedTasks: number;
  totalHours: number;
}

export interface TimeReportByDateRange {
  startDate: string;
  endDate: string;
  totalHours: number;
  totalEntries: number;
  averageHoursPerDay: number;
  entriesByDay: DayEntry[];
  entriesByTask: TaskEntry[];
}

export interface DayEntry {
  date: string;
  hours: number;
  entriesCount: number;
}

export interface TaskEntry {
  taskId: number;
  taskTitle: string;
  hours: number;
  entriesCount: number;
}

export interface ExecutiveSummary {
  totalEmployees: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  completionRate: number;
  totalDepartments: number;
  totalHoursLastMonth: number;
  averageHoursPerEmployee: number;
}

export interface MySummary {
  userName: string;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  pendingTasks: number;
  totalHours: number;
  averageHoursPerTask: number;
}