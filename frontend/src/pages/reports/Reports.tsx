// pages/reports/Reports.tsx
import { useState, useEffect } from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
} from "@mui/material";
import {
  Download as DownloadIcon,
  Assessment as AssessmentIcon,
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  Business as BusinessIcon,
  Person as PersonIcon,
  DateRange as DateRangeIcon,
} from "@mui/icons-material";
import { reportsService } from "../../services/reports.service";
import { excelUtils } from "../../utils/excel.utils";
import { useAuth } from "../../auth/useAuth";
import type {
  ExecutiveSummary,
  MySummary,
  GeneralTimeReport,
  TimeReportByDepartment,
} from "../../types/report";
import { MainLayout } from "../../components/layout/MainLayout";
import { DateRangeReportTab } from "./DateRangeReportTab";
import { UserReportTab } from "./UserReportTab";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`report-tabpanel-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function Reports() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Estados para cada tipo de reporte
  const [executiveSummary, setExecutiveSummary] =
    useState<ExecutiveSummary | null>(null);
  const [mySummary, setMySummary] = useState<MySummary | null>(null);
  const [generalReport, setGeneralReport] = useState<GeneralTimeReport | null>(
    null
  );
  const [departmentsReport, setDepartmentsReport] = useState<
    TimeReportByDepartment[]
  >([]);

  // Filtros de fecha
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
      const loadInitialData = async () => {
    if (isAdmin) {
      await loadExecutiveSummary();
    } else {
      await loadMySummary();
    }
  };
    loadInitialData();
  }, [isAdmin]);

  const loadExecutiveSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await reportsService.getExecutiveSummary();
      setExecutiveSummary(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Error loading summary");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadMySummary = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await reportsService.getMySummary();
      setMySummary(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Error loading your summary");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadGeneralReport = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await reportsService.getGeneralReport(startDate, endDate);
      setGeneralReport(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Error loading general report");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadDepartmentsReport = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await reportsService.getDepartmentsReport(
        startDate,
        endDate
      );
      setDepartmentsReport(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Error loading department report");
      }
    } finally {
      setLoading(false);
    }
  };
  const handleExportExecutiveSummary = () => {
    if (executiveSummary) {
      excelUtils.exportExecutiveSummary(executiveSummary);
    }
  };

  const handleExportGeneralReport = () => {
    if (generalReport) {
      excelUtils.exportGeneralReport(generalReport);
    }
  };

  const handleExportDepartmentsReport = () => {
    if (departmentsReport.length > 0) {
      excelUtils.exportDepartmentsReport(departmentsReport);
    }
  };
  return (
    <MainLayout>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            <AssessmentIcon sx={{ mr: 2, verticalAlign: "middle" }} />
            Reports
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View and export time tracking reports
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Tab Navigation */}
        <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
          <Tabs
            value={tabValue}
            onChange={(_, newValue) => setTabValue(newValue)}
          >
            <Tab
              label="Dashboard"
              value={0}
              icon={<TrendingUpIcon />}
              iconPosition="start"
            />

            {isAdmin && (
              <Tab
                label="General Report"
                value={1}
                icon={<PeopleIcon />}
                iconPosition="start"
              />
            )}

            {isAdmin && (
              <Tab
                label="Departments"
                value={2}
                icon={<BusinessIcon />}
                iconPosition="start"
              />
            )}

            <Tab
              label={isAdmin ? "By User" : "My Report"}
              value={3}
              icon={<PersonIcon />}
              iconPosition="start"
            />

            <Tab
              label="Date Range"
              value={4}
              icon={<DateRangeIcon />}
              iconPosition="start"
            />
          </Tabs>
        </Box>

        {/* Tab 0: Dashboard */}
        <TabPanel value={tabValue} index={0}>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <CircularProgress />
            </Box>
          ) : isAdmin && executiveSummary ? (
            <>
              <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 3 }}>
                <Button
                  variant="contained"
                  startIcon={<DownloadIcon />}
                  onClick={handleExportExecutiveSummary}
                >
                  Export to Excel
                </Button>
              </Box>

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card>
                    <CardContent>
                      <Typography color="text.secondary" gutterBottom>
                        Total Employees
                      </Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {executiveSummary.totalEmployees}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card>
                    <CardContent>
                      <Typography color="text.secondary" gutterBottom>
                        Total Tasks
                      </Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {executiveSummary.totalTasks}
                      </Typography>
                      <Chip
                        label={`${executiveSummary.completionRate}% completed`}
                        color="success"
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    </CardContent>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card>
                    <CardContent>
                      <Typography color="text.secondary" gutterBottom>
                        Total Hours (Last Month)
                      </Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {executiveSummary.totalHoursLastMonth}h
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card>
                    <CardContent>
                      <Typography color="text.secondary" gutterBottom>
                        Avg Hours/Employee
                      </Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {executiveSummary.averageHoursPerEmployee}h
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </>
          ) : mySummary ? (
            <>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card>
                    <CardContent>
                      <Typography color="text.secondary" gutterBottom>
                        Total Tasks
                      </Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {mySummary.totalTasks}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card>
                    <CardContent>
                      <Typography color="text.secondary" gutterBottom>
                        Completed
                      </Typography>
                      <Typography variant="h4" fontWeight={700} color="success.main">
                        {mySummary.completedTasks}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card>
                    <CardContent>
                      <Typography color="text.secondary" gutterBottom>
                        Total Hours
                      </Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {mySummary.totalHours}h
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card>
                    <CardContent>
                      <Typography color="text.secondary" gutterBottom>
                        Avg Hours/Task
                      </Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {mySummary.averageHoursPerTask}h
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </>
          ) : null}
        </TabPanel>

        {/* Tab 1: General Report (ADMIN only) */}
        {isAdmin && (
          <TabPanel value={tabValue} index={1}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Grid container spacing={2} alignItems="center">
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="date"
                      label="Start Date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="date"
                      label="End Date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={loadGeneralReport}
                      disabled={loading}
                    >
                      Generate Report
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                <CircularProgress />
              </Box>
            ) : generalReport ? (
              <>
                <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
                  <Button
                    variant="contained"
                    startIcon={<DownloadIcon />}
                    onClick={handleExportGeneralReport}
                  >
                    Export to Excel
                  </Button>
                </Box>

                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Employee</TableCell>
                        <TableCell>Email</TableCell>
                        <TableCell align="right">Total Tasks</TableCell>
                        <TableCell align="right">Completed</TableCell>
                        <TableCell align="right">Total Hours</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {generalReport.employees.map((emp) => (
                        <TableRow key={emp.userId}>
                          <TableCell>{emp.userName}</TableCell>
                          <TableCell>{emp.userEmail}</TableCell>
                          <TableCell align="right">{emp.totalTasks}</TableCell>
                          <TableCell align="right">{emp.completedTasks}</TableCell>
                          <TableCell align="right">{emp.totalHours}h</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            ) : null}
          </TabPanel>
        )}

        {/* Tab 2: Departments Report (ADMIN only) */}
        {isAdmin && (
          <TabPanel value={tabValue} index={2}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Grid container spacing={2} alignItems="center">
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="date"
                      label="Start Date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="date"
                      label="End Date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={loadDepartmentsReport}
                      disabled={loading}
                    >
                      Generate Report
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                <CircularProgress />
              </Box>
            ) : departmentsReport.length > 0 ? (
              <>
                <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
                  <Button
                    variant="contained"
                    startIcon={<DownloadIcon />}
                    onClick={handleExportDepartmentsReport}
                  >
                    Export to Excel
                  </Button>
                </Box>

                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Department</TableCell>
                        <TableCell align="right">Total Tasks</TableCell>
                        <TableCell align="right">Completed</TableCell>
                        <TableCell align="right">Employees</TableCell>
                        <TableCell align="right">Total Hours</TableCell>
                        <TableCell align="right">Avg Hours/Task</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {departmentsReport.map((dept) => (
                        <TableRow key={dept.departmentId}>
                          <TableCell>{dept.departmentName}</TableCell>
                          <TableCell align="right">{dept.totalTasks}</TableCell>
                          <TableCell align="right">{dept.completedTasks}</TableCell>
                          <TableCell align="right">{dept.employeeCount}</TableCell>
                          <TableCell align="right">{dept.totalHours}h</TableCell>
                          <TableCell align="right">
                            {dept.averageHoursPerTask}h
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            ) : null}
          </TabPanel>
        )}

        {/* Tab 3: User Report (EMPLOYEE only sees their own) */}
        <TabPanel value={tabValue} index={3}>
          <UserReportTab />
        </TabPanel>

        {/* Tab 4: Date Range Report */}
        <TabPanel value={tabValue} index={4}>
          <DateRangeReportTab />
        </TabPanel>
      </Container>
    </MainLayout>
  );
}