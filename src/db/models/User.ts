import { DataTypes, Model, Sequelize } from "sequelize";
import type {
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  HasOneGetAssociationMixin,
  HasOneSetAssociationMixin,
  HasOneCreateAssociationMixin,
} from "sequelize";

import type { NonAttribute } from "sequelize";
import type { Profile } from "./Profile.js";


export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<number>;
  declare email: string;
  declare password_hash: string;
  declare role: "USER" | "ADMIN";
  declare confirmed: boolean;
  declare banned: CreationOptional<boolean>;
  declare profile?: NonAttribute<Profile>;

  declare getProfile: HasOneGetAssociationMixin<Profile>;
  declare setProfile: HasOneSetAssociationMixin<Profile, number>;
  declare createProfile: HasOneCreateAssociationMixin<Profile>;

  static initModel(sequelize: Sequelize) {
    User.init({
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      email: { type: DataTypes.STRING, allowNull: false, unique: true },
      password_hash: { type: DataTypes.STRING(255), allowNull: false },
      role: { type: DataTypes.ENUM("USER", "ADMIN"), allowNull: false, defaultValue: "USER" },
      confirmed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      banned: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    }, { sequelize, tableName: "users", timestamps: true, paranoid: true, deletedAt: "deletedAt" });
  }

  static associate(models: any) {
    User.hasOne(models.Profile, {
  as: "profile",
  foreignKey: { name: "userId", field: "userid" },
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

  }
}

