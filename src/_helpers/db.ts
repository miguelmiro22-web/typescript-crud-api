import { Sequelize } from 'sequelize';
import { User, UserFactory } from '../users/user.model';
const config = require('../../config.json');

export interface Database {
  sequelize: Sequelize;
  User: typeof User;
}

const db = {} as Database;

async function initialize(): Promise<void> {
  const { host, port, user, password, database } = config.database;
  const sequelize = new Sequelize(database, user, password, {
    host,
    port,
    dialect: 'mysql'
  });

  db.User = UserFactory(sequelize);
  db.sequelize = sequelize;

  await sequelize.sync({ alter: true });
}

export { db, initialize };