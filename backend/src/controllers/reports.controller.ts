import { Request, Response } from "express";
import {
  dateRangeSchema,
  optionalDateRangeSchema,
  userIdParams,
} from "../schemas/reports.schema";
import { reportsService } from "../services/reports.service";

export class ReportsController {
  /**
   * GET /reports/user/:userId
   * Query params: startDate?, endDate? (formato: YYYY-MM-DD)
   */
  async getTimeByUser(req: Request, res: Response) {
    const { userId } = userIdParams.parse(req.params);
    const { startDate, endDate } = optionalDateRangeSchema.parse(req.query);
    const report = await reportsService.getTimeReportByUser(
      userId,
      req.user!.userId,
      req.user!.role,
      startDate,
      endDate
    );
    res.json(report);
  }

  /**
   * GET /reports/general
   * Query params: startDate?, endDate? (formato: YYYY-MM-DD)
   */
  async getGeneralReport(req: Request, res: Response) {
    const { startDate, endDate } = optionalDateRangeSchema.parse(req.query);
    const report = await reportsService.getGeneralTimeReport(
      req.user!.role,
      startDate,
      endDate
    );
    res.json(report);
  }

  /**
   * GET /reports/departments
   * Query params: startDate?, endDate? (formato: YYYY-MM-DD)
   */
  async getDepartmentsReport(req: Request, res: Response) {
    const { startDate, endDate } = optionalDateRangeSchema.parse(req.query);
    const report = await reportsService.getTimeReportByDepartment(
      req.user!.role,
      startDate,
      endDate
    );
    res.json(report);
  }

  /**
   * GET /reports/date-range
   * Query params: startDate (required), endDate (required)
   */
  async getDateRangeReport(req: Request, res: Response) {
    const { startDate, endDate } = dateRangeSchema.parse(req.query);
    const report = await reportsService.getTimeReportByDateRange(
      req.user!.userId,
      req.user!.role,
      startDate,
      endDate
    );
    res.json(report);
  }

  /**
   * GET /reports/summary
   * Resumen ejecutivo (solo ADMIN)
   */
  async getExecutiveSummary(req: Request, res: Response) {
    res.json(await reportsService.getExecutiveSummary(req.user!.role));
  }

  /**
   * GET /reports/my-summary
   * Resumen personal del usuario (EMPLOYEE ve su propio resumen)
   */
  async getMySummary(req: Request, res: Response) {
    const report = await reportsService.getTimeReportByUser(
      req.user!.userId,
      req.user!.userId,
      req.user!.role
    );

    // Simplificar respuesta para summary personal
    res.json({
      userName: report.userName,
      totalTasks: report.totalTasks,
      completedTasks: report.completedTasks,
      inProgressTasks: report.inProgressTasks,
      pendingTasks: report.pendingTasks,
      totalHours: report.totalHours,
      averageHoursPerTask: report.averageHoursPerTask,
    });
  }
}

export const reportsController = new ReportsController();
