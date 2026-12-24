import type { ReactNode } from "react";
import { Button, Card, CardContent, Grid, TextField } from "@mui/material";

interface Props {
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onGenerate: () => void;
  disabled?: boolean;
  children?: ReactNode;
}

/** Fechas y botón de generar. `children` añade otro filtro al principio. */
export function ReportFilters({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onGenerate,
  disabled,
  children,
}: Props) {
  const size = { xs: 12, sm: children ? 3 : 4 };

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Grid container spacing={2} alignItems="center">
          {children && <Grid size={size}>{children}</Grid>}
          <Grid size={size}>
            <TextField
              fullWidth
              type="date"
              label="Start Date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Grid>
          <Grid size={size}>
            <TextField
              fullWidth
              type="date"
              label="End Date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Grid>
          <Grid size={size}>
            <Button
              fullWidth
              variant="contained"
              onClick={onGenerate}
              disabled={disabled}
            >
              Generate Report
            </Button>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}
