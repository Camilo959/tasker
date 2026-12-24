import { useState } from "react";
import { Alert, Grid, Typography } from "@mui/material";
import { reportsService } from "../../services/reports.service";
import type { TimeReportByDateRange } from "../../types/report";
import { formatDateOnly } from "../../utils/date.utils";
import { excelUtils } from "../../utils/excel.utils";
import { ReportFilters } from "./ReportFilters";
import { ExportButton, ReportTable, StatCards } from "./ReportResult";

/** La API devuelve todas las horas a un ADMIN y solo las propias a un EMPLOYEE. */
export function DateRangeReportTab() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [report, setReport] = useState<TimeReportByDateRange | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    setLoading(true);
    setError("");
    setReport(null);
    try {
      setReport(await reportsService.getDateRangeReport(startDate, endDate));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ReportFilters
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onGenerate={handleGenerate}
        disabled={loading || !startDate || !endDate}
      />

      {error && <Alert severity="error">{error}</Alert>}

      {report && (
        <>
          <ExportButton onClick={() => excelUtils.exportDateRangeReport(report)} />
          <StatCards
            stats={[
              ["Total Hours", `${report.totalHours}h`],
              ["Time Entries", report.totalEntries],
              ["Avg Hours/Day", `${report.averageHoursPerDay}h`],
            ]}
          />
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="h6" gutterBottom>
                By Day
              </Typography>
              <ReportTable
                headers={["Date", "Entries", "Hours"]}
                numericFrom={1}
                rows={report.entriesByDay.map((day) => ({
                  key: day.date,
                  cells: [
                    formatDateOnly(day.date),
                    day.entriesCount,
                    `${day.hours}h`,
                  ],
                }))}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="h6" gutterBottom>
                By Task
              </Typography>
              <ReportTable
                headers={["Task", "Entries", "Hours"]}
                numericFrom={1}
                rows={report.entriesByTask.map((task) => ({
                  key: task.taskId,
                  cells: [task.taskTitle, task.entriesCount, `${task.hours}h`],
                }))}
              />
            </Grid>
          </Grid>
        </>
      )}
    </>
  );
}
