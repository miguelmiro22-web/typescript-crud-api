import express, { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { userService } from './user.service';
import { Role } from '../_helpers/role';

const router = express.Router();

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', _delete);

async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { res.json(await userService.getAll()); }
  catch (err) { next(err); }
}

async function getById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { res.json(await userService.getById(Number(req.params.id))); }
  catch (err: any) {
    if (err.message === 'User not found') {
      res.status(404).json({ message: err.message }); return;
    }
    next(err);
  }
}

async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  const schema = Joi.object({
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    email: Joi.string().email().required(),
    role: Joi.string().valid(Role.Admin, Role.User).required(),
    password: Joi.string().min(6).required()
  });
  const { error } = schema.validate(req.body);
  if (error) { res.status(400).json({ message: error.details[0].message }); return; }
  try { await userService.create(req.body); res.json({ message: 'User created successfully' }); }
  catch (err) { next(err); }
}

async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  const schema = Joi.object({
    firstName: Joi.string().empty(''),
    lastName: Joi.string().empty(''),
    email: Joi.string().email().empty(''),
    role: Joi.string().valid(Role.Admin, Role.User).empty(''),
    password: Joi.string().min(6).empty('')
  });
  const { error } = schema.validate(req.body);
  if (error) { res.status(400).json({ message: error.details[0].message }); return; }
  try { await userService.update(Number(req.params.id), req.body); res.json({ message: 'User updated successfully' }); }
  catch (err) { next(err); }
}

async function _delete(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { await userService.delete(Number(req.params.id)); res.json({ message: 'User deleted successfully' }); }
  catch (err) { next(err); }
}

export default router;