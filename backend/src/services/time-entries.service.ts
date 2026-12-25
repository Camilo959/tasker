import { prisma } from "../config/db.config";
import { AppError } from "../errors/app-error";
import { buildDateFilter } from "../utils/date.util";

const MAX_DAILY_HOURS = 12;

interface CreateTimeEntryDTO {
  taskId: number;
  date: Date;
  hoursWorked: number;
  description?: string | null;
}

interface UpdateTimeEntryDTO {
  date?: Date;
  hoursWorked?: number;
  description?: string | null;
}

export class TimeEntriesService {
  /**
   * ✅ Crear un registro de tiempo
   */
  async createTimeEntry(
    data: CreateTimeEntryDTO,
    userId: number,
    userRole: string
  ) {
    // Verificar que la tarea existe
    const task = await prisma.task.findUnique({
      where: { id: data.taskId },
    });

    if (!task) {
      throw new AppError("TASK_NOT_FOUND");
    }

    // EMPLOYEE solo puede registrar tiempo en sus tareas
    if (userRole === "EMPLOYEE" && task.assignedToId !== userId) {
      throw new AppError("TIME_ENTRY_CREATE_FORBIDDEN");
    }

    // Validar que hoursWorked sea positivo
    if (!(data.hoursWorked > 0)) {
      throw new AppError("INVALID_HOURS");
    }
    // ✅ AGREGAR AQUÍ: Validar límite de 12 horas por día
    await this.validateDailyHoursLimit(userId, data.date, data.hoursWorked);

    // Crear TimeEntry
    const timeEntry = await prisma.timeEntry.create({
      data: {
        taskId: data.taskId,
        userId,
        date: data.date,
        hoursWorked: data.hoursWorked,
        description: data.description || null,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        task: true,
      },
    });

    // ✅ Actualizar hoursSpent en Task (suma total)
    await this.updateTaskTotalHours(data.taskId);

    return timeEntry;
  }

  /**
   * ✅ NUEVA FUNCIÓN: Validar límite de 12 horas por día
   */
  private async validateDailyHoursLimit(
    userId: number,
    date: Date,
    newHours: number,
    excludeEntryId?: number
  ): Promise<void> {
    // Obtener todos los time entries del usuario en ese día
    const existingEntries = await prisma.timeEntry.findMany({
      where: {
        userId,
        date: buildDateFilter(date, date),
        // Excluir el entry que se está editando (si aplica)
        ...(excludeEntryId && { id: { not: excludeEntryId } }),
      },
    });

    // Calcular total de horas ya registradas
    const totalExistingHours = existingEntries.reduce(
      (sum, entry) => sum + entry.hoursWorked,
      0
    );

    // Calcular total con las nuevas horas
    const totalHours = totalExistingHours + newHours;

    // Validar límite de 12 horas
    if (totalHours > MAX_DAILY_HOURS) {
      throw new AppError("DAILY_LIMIT_EXCEEDED", {
        registered: totalExistingHours.toFixed(1),
        requested: newHours,
        max: MAX_DAILY_HOURS,
      });
    }
  }

  /**
   * ✅ Obtener registros de tiempo de una tarea
   */
  async getTimeEntriesByTask(
    taskId: number,
    userId: number,
    userRole: string
  ) {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new AppError("TASK_NOT_FOUND");
    }

    // Verificar permisos: ADMIN ve todos, EMPLOYEE solo si es suya
    if (userId && userRole && userRole === "EMPLOYEE" && task.assignedToId !== userId) {
      throw new AppError("TIME_ENTRY_VIEW_FORBIDDEN");
    }

    return await prisma.timeEntry.findMany({
      where: { taskId },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { date: "desc" },
    });
  }

  /**
   * ✅ Obtener todos los registros de tiempo del usuario (EMPLOYEE ve solo los suyos)
   */
  async getMyTimeEntries(userId: number, userRole: string) {
    let where: any = { userId };

    // ADMIN ve todos los registros, EMPLOYEE solo los suyos
    if (userRole === "EMPLOYEE") {
      where.userId = userId;
    } else if (userRole === "ADMIN") {
      // Podría filtrar opcionalmente si lo necesita
      delete where.userId;
    }

    return await prisma.timeEntry.findMany({
      where,
      include: {
        task: { select: { id: true, title: true } },
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { date: "desc" },
    });
  }

  /**
   * ✅ Actualizar un registro de tiempo
   */
  async updateTimeEntry(
    timeEntryId: number,
    data: UpdateTimeEntryDTO,
    userId: number,
    userRole: string
  ) {
    const timeEntry = await prisma.timeEntry.findUnique({
      where: { id: timeEntryId },
    });

    if (!timeEntry) {
      throw new AppError("TIME_ENTRY_NOT_FOUND");
    }

    // EMPLOYEE solo puede editar sus propios registros
    if (userRole === "EMPLOYEE" && timeEntry.userId !== userId) {
      throw new AppError("TIME_ENTRY_EDIT_FORBIDDEN");
    }

    // Validar horas si se proporciona
    if (data.hoursWorked !== undefined && !(data.hoursWorked > 0)) {
      throw new AppError("INVALID_HOURS");
    }

    // ✅ AGREGAR AQUÍ: Validar límite si cambia fecha u horas
    if (data.date || data.hoursWorked) {
      const newDate = data.date || timeEntry.date;
      const newHours = data.hoursWorked || timeEntry.hoursWorked;

      // Validar excluyendo el entry actual del cálculo
      await this.validateDailyHoursLimit(
        timeEntry.userId,
        newDate,
        newHours,
        timeEntryId  // ← Excluye este entry del total
      );
    }

    const updated = await prisma.timeEntry.update({
      where: { id: timeEntryId },
      data: {
        date: data.date,
        hoursWorked: data.hoursWorked,
        description: data.description,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        task: true,
      },
    });

    // ✅ Recalcular horas de la tarea
    await this.updateTaskTotalHours(updated.taskId);

    return updated;
  }

  /**
   * ✅ Eliminar un registro de tiempo
   */
  async deleteTimeEntry(
    timeEntryId: number,
    userId: number,
    userRole: string
  ) {
    const timeEntry = await prisma.timeEntry.findUnique({
      where: { id: timeEntryId },
    });

    if (!timeEntry) {
      throw new AppError("TIME_ENTRY_NOT_FOUND");
    }

    // EMPLOYEE solo puede eliminar sus propios registros
    if (userRole === "EMPLOYEE" && timeEntry.userId !== userId) {
      throw new AppError("TIME_ENTRY_DELETE_FORBIDDEN");
    }

    const deleted = await prisma.timeEntry.delete({
      where: { id: timeEntryId },
    });

    // ✅ Recalcular horas de la tarea
    await this.updateTaskTotalHours(deleted.taskId);

    return { message: "Registro de tiempo eliminado" };
  }

  /**
   * 🔧 Privado: Recalcular hoursSpent de la tarea
   */
  private async updateTaskTotalHours(taskId: number): Promise<void> {
    const timeEntries = await prisma.timeEntry.findMany({
      where: { taskId },
    });

    const totalHours = timeEntries.reduce(
      (sum, entry) => sum + entry.hoursWorked,
      0
    );

    await prisma.task.update({
      where: { id: taskId },
      data: { hoursSpent: totalHours },
    });
  }
}

export const timeEntriesService = new TimeEntriesService();