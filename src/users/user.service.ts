import bcrypt from 'bcryptjs';
import { db } from '../_helpers/db';
import { UserAttributes } from './user.model';

type UserCreationAttributes = Omit<UserAttributes, 'id' | 'passwordHash'> & { password: string };

async function getAll(): Promise<any[]> {
  return db.User.findAll();
}

async function getById(id: number): Promise<any> {
  const user = await db.User.findByPk(id);
  if (!user) throw new Error('User not found');
  return user;
}

async function create(params: UserCreationAttributes): Promise<void> {
  const exists = await db.User.findOne({ where: { email: params.email }, paranoid: false } as any);
  if (exists) throw new Error(`Email "${params.email}" is already registered`);
  const passwordHash = await bcrypt.hash(params.password, 10);
  await db.User.create({ ...params, passwordHash } as any);
}

async function update(id: number, params: Partial<UserCreationAttributes>): Promise<void> {
  const user = await db.User.findByPk(id, { attributes: { include: ['passwordHash'] } } as any) as any;
  if (!user) throw new Error('User not found');
  if (params.password) {
    (params as any).passwordHash = await bcrypt.hash(params.password, 10);
  }
  Object.assign(user, params);
  await user.save();
}

async function _delete(id: number): Promise<void> {
  const user = await db.User.findByPk(id) as any;
  if (!user) throw new Error('User not found');
  await user.destroy();
}

export const userService = { getAll, getById, create, update, delete: _delete };