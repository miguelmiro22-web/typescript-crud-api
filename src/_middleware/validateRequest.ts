import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

export function validateRequest(
  req: Request,
  res: Response,
  next: NextFunction,
  schema: Joi.ObjectSchema
): void {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    res.status(400).json({ message: error.details.map(d => d.message).join(', ') });
  } else {
    next();
  }
}