import { useEffect, useState } from "react";
import { Alert, MenuItem, TextField, Typography } from "@mui/material";
import { useAuth } from "../../auth/useAuth";
import { apiService } from "../../services/api.service";
import { reportsService } from "../../services/reports.service";
import type { TimeReportByUser } from "../../types/report";
import type { User } from "../../types/user";
import { excelUtils } from "../../utils/excel.utils";
import { ReportFilters } from "./ReportFilters";
import { ExportButton, ReportTable, StatCards } from "./ReportResult";

/** Un ADMIN elige el usuario; un EMPLOYEE solo ve su propio reporte. */
export function UserReportTab() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [report, setReport] = useState<TimeReportByUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;
    apiService
      .getUsers()
      .then(setUsers)
      .catch(() => setError("Error loading users"));
  }, [isAdmin]);

  const userId = isAdmin ? Number(selectedUserId) : user?.id;

  const handleGenerate = async () => {
    if (!userId) return;
    setLoading(true);
    setError("");
    setReport(null);
    try {
      setReport(await reportsService.getUserReport(userId, startDate, endDate));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading user report");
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
        disabled={loading || !userId}
      >
        {isAdmin && (
          <TextField
            fullWidth
            select
            label="User"
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
          >
            {users.map((u) => (
              <MenuItem key={u.id} value={String(u.id)}>
                {u.name}
                {u.isActive ? "" : " (inactive)"}
              </MenuItem>
            ))}
          </TextField>
        )}
      </ReportFilters>

      {error && <Alert severity="error">{error}</Alert>}

      {report && (
        <>
          <ExportButton onClick={() => excelUtils.exportUserReport(report)} />
          <Typography variant="h6" gutterBottom>
            {report.userName}
          </Typography>
          <StatCards
            stats={[
              ["Total Hours", `${report.totalHours}h`],
              ["Assigned Tasks", report.totalTasks],
              ["Completed", report.completedTasks],
              ["Avg Hours/Task", `${report.averageHoursPerTask}h`],
            ]}
          />
          <ReportTable
            headers={["Task", "Department", "Status", "Hours"]}
            numericFrom={3}
            rows={report.taskDetails.map((task) => ({
              key: task.taskId,
              cells: [
                task.title,
                task.department ?? "N/A",
                task.status.replace("_", " "),
                `${task.hoursSpent}h`,
              ],
            }))}
          />
        </>
      )}
    </>
  );
}
