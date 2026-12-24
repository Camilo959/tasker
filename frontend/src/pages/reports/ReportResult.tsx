import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { Download as DownloadIcon } from "@mui/icons-material";

export function ExportButton({ onClick }: { onClick: () => void }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
      <Button variant="contained" startIcon={<DownloadIcon />} onClick={onClick}>
        Export to Excel
      </Button>
    </Box>
  );
}

export function StatCards({ stats }: { stats: Array<[string, string | number]> }) {
  return (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      {stats.map(([label, value]) => (
        <Grid key={label} size={{ xs: 12, sm: 6, md: 12 / stats.length }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                {label}
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                {value}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}

interface ReportTableProps {
  /** Los encabezados a partir de `numericFrom` se alinean a la derecha. */
  headers: string[];
  numericFrom: number;
  rows: Array<{ key: string | number; cells: Array<string | number> }>;
}

export function ReportTable({ headers, numericFrom, rows }: ReportTableProps) {
  const align = (index: number) => (index >= numericFrom ? "right" : "left");

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            {headers.map((header, i) => (
              <TableCell key={header} align={align(i)}>
                {header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={headers.length} align="center">
                No data for this period
              </TableCell>
            </TableRow>
          )}
          {rows.map((row) => (
            <TableRow key={row.key}>
              {row.cells.map((cell, i) => (
                <TableCell key={headers[i]} align={align(i)}>
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
