// services/reports.service.ts
import axios from "../api/axios";
import type {
  TimeReportByUser,
  GeneralTimeReport,
  TimeReportByDepartment,
  TimeReportByDateRange,
  ExecutiveSummary,
  MySummary,
} from "../types/report";

export const reportsService = {
  /**
   * Obtener resumen ejecutivo (solo ADMIN)
   */
  async getExecutiveSummary(): Promise<ExecutiveSummary> {
    const response = await axios.get("/reports/summary");
    return response.data;
  },

  /**
   * Obtener mi resumen personal
   */
  async getMySummary(): Promise<MySummary> {
    const response = await axios.get("/reports/my-summary");
    return response.data;
  },

  /**
   * Obtener reporte general de todos los empleados
   */
  async getGeneralReport(
    startDate?: string,
    endDate?: string
  ): Promise<GeneralTimeReport> {
    const params = new URLSearchParams();
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);

    const response = await axios.get(`/reports/general?${params.toString()}`);
    return response.data;
  },

  /**
   * Obtener reporte por departamentos
   */
  async getDepartmentsReport(
    startDate?: string,
    endDate?: string
  ): Promise<TimeReportByDepartment[]> {
    const params = new URLSearchParams();
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);

    const response = await axios.get(
      `/reports/departments?${params.toString()}`
    );
    return response.data;
  },

  /**
   * Obtener reporte de un usuario específico
   */
  async getUserReport(
    userId: number,
    startDate?: string,
    endDate?: string
  ): Promise<TimeReportByUser> {
    const params = new URLSearchParams();
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);

    const response = await axios.get(
      `/reports/user/${userId}?${params.toString()}`
    );
    return response.data;
  },

  /**
   * Obtener reporte por rango de fechas
   */
  async getDateRangeReport(
    startDate: string,
    endDate: string
  ): Promise<TimeReportByDateRange> {
    const response = await axios.get(
      `/reports/date-range?startDate=${startDate}&endDate=${endDate}`
    );
    return response.data;
  },
};