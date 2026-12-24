// utils/excel.utils.ts
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { getLocalToday } from "./date.utils";
import type {
  TimeReportByUser,
  GeneralTimeReport,
  TimeReportByDepartment,
  TimeReportByDateRange,
  ExecutiveSummary,
} from "../types/report";

export const excelUtils = {
  /**
   * Exportar resumen ejecutivo a Excel
   */
  exportExecutiveSummary(data: ExecutiveSummary): void {
    const ws = XLSX.utils.json_to_sheet([
      {
        "Total Employees": data.totalEmployees,
        "Total Tasks": data.totalTasks,
        "Completed Tasks": data.completedTasks,
        "Pending Tasks": data.pendingTasks,
        "Completion Rate (%)": data.completionRate,
        "Total Departments": data.totalDepartments,
        "Total Hours (Last Month)": data.totalHoursLastMonth,
        "Avg Hours per Employee": data.averageHoursPerEmployee,
      },
    ]);

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Executive Summary");

    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(blob, `executive-summary-${this.getDateString()}.xlsx`);
  },

  /**
   * Exportar reporte de usuario a Excel
   */
  exportUserReport(data: TimeReportByUser): void {
    // Hoja 1: Resumen del usuario
    const summaryData = [
      {
        User: data.userName,
        Email: data.userEmail,
        "Total Tasks": data.totalTasks,
        "Completed Tasks": data.completedTasks,
        "In Progress Tasks": data.inProgressTasks,
        "Pending Tasks": data.pendingTasks,
        "Total Hours": data.totalHours,
        "Avg Hours per Task": data.averageHoursPerTask,
      },
    ];

    const wsSummary = XLSX.utils.json_to_sheet(summaryData);

    // Hoja 2: Detalle de tareas
    const tasksData = data.taskDetails.map((task) => ({
      "Task ID": task.taskId,
      Title: task.title,
      Status: task.status,
      Department: task.department || "N/A",
      "Hours Spent": task.hoursSpent,
    }));

    const wsTasks = XLSX.utils.json_to_sheet(tasksData);

    // Crear workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");
    XLSX.utils.book_append_sheet(wb, wsTasks, "Tasks Detail");

    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(
      blob,
      `user-report-${data.userName.replace(/\s+/g, "-")}-${this.getDateString()}.xlsx`
    );
  },

  /**
   * Exportar reporte general a Excel
   */
  exportGeneralReport(data: GeneralTimeReport): void {
    // Hoja 1: Resumen general
    const summaryData = [
      {
        "Total Employees": data.totalEmployees,
        "Total Tasks": data.totalTasks,
        "Total Hours": data.totalHours,
        "Avg Hours per Employee": data.averageHoursPerEmployee,
      },
    ];

    const wsSummary = XLSX.utils.json_to_sheet(summaryData);

    // Hoja 2: Detalle por empleado
    const employeesData = data.employees.map((emp) => ({
      "User ID": emp.userId,
      Name: emp.userName,
      Email: emp.userEmail,
      "Total Tasks": emp.totalTasks,
      "Completed Tasks": emp.completedTasks,
      "Total Hours": emp.totalHours,
    }));

    const wsEmployees = XLSX.utils.json_to_sheet(employeesData);

    // Crear workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");
    XLSX.utils.book_append_sheet(wb, wsEmployees, "Employees");

    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(blob, `general-report-${this.getDateString()}.xlsx`);
  },

  /**
   * Exportar reporte de departamentos a Excel
   */
  exportDepartmentsReport(data: TimeReportByDepartment[]): void {
    const deptData = data.map((dept) => ({
      "Department ID": dept.departmentId,
      "Department Name": dept.departmentName,
      "Total Tasks": dept.totalTasks,
      "Completed Tasks": dept.completedTasks,
      "In Progress Tasks": dept.inProgressTasks,
      "Pending Tasks": dept.pendingTasks,
      "Total Hours": dept.totalHours,
      "Employee Count": dept.employeeCount,
      "Avg Hours per Task": dept.averageHoursPerTask,
    }));

    const ws = XLSX.utils.json_to_sheet(deptData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Departments");

    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(blob, `departments-report-${this.getDateString()}.xlsx`);
  },

  /**
   * Exportar reporte por rango de fechas a Excel
   */
  exportDateRangeReport(data: TimeReportByDateRange): void {
    // Hoja 1: Resumen
    const summaryData = [
      {
        "Start Date": data.startDate,
        "End Date": data.endDate,
        "Total Hours": data.totalHours,
        "Total Entries": data.totalEntries,
        "Avg Hours per Day": data.averageHoursPerDay,
      },
    ];

    const wsSummary = XLSX.utils.json_to_sheet(summaryData);

    // Hoja 2: Horas por día
    const dayData = data.entriesByDay.map((day) => ({
      Date: day.date,
      Hours: day.hours,
      "Entries Count": day.entriesCount,
    }));

    const wsDay = XLSX.utils.json_to_sheet(dayData);

    // Hoja 3: Horas por tarea
    const taskData = data.entriesByTask.map((task) => ({
      "Task ID": task.taskId,
      "Task Title": task.taskTitle,
      Hours: task.hours,
      "Entries Count": task.entriesCount,
    }));

    const wsTask = XLSX.utils.json_to_sheet(taskData);

    // Crear workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");
    XLSX.utils.book_append_sheet(wb, wsDay, "By Day");
    XLSX.utils.book_append_sheet(wb, wsTask, "By Task");

    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(
      blob,
      `date-range-report-${data.startDate}-to-${data.endDate}.xlsx`
    );
  },

  /**
   * Obtener fecha actual en formato string
   */
  getDateString(): string {
    return getLocalToday();
  },
};