import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/app-error";

export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== "ADMIN") {
        throw new AppError("ADMIN_ONLY");
    }
    next();
};

export const isEmployee = (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== "EMPLOYEE") {
        throw new AppError("EMPLOYEE_ONLY");
    }
    next();
};

// Middleware para permitir tanto ADMIN como EMPLOYEE
export const isAdminOrEmployee = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (req.user?.role !== "ADMIN" && req.user?.role !== "EMPLOYEE") {
        throw new AppError("FORBIDDEN");
    }
    next();
};