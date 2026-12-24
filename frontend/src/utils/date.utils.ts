/**
 * Las fechas de trabajo son días de calendario que la API guarda como
 * medianoche UTC. Se muestran en UTC para que el día no cambie según la zona
 * horaria del navegador.
 */
export const formatDateOnly = (value: string): string =>
  new Date(value).toLocaleDateString("en-US", { timeZone: "UTC" });

/** Día actual del usuario, en su zona horaria, con formato YYYY-MM-DD. */
export const getLocalToday = (): string => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};
