import { DataTypes, Model, Sequelize } from "sequelize";
import type {
  InferAttributes,
  InferCreationAttributes,
  CreationOptional
} from "sequelize";

export class Profile extends Model<InferAttributes<Profile>, InferCreationAttributes<Profile>> {
  declare id: CreationOptional<number>;
  declare userId: number;
  declare username: string;
  declare avatarUrl: string | null;
  declare avatarPublicId: string | null;
  declare bio: string | null;
  declare country: string | null;

  static initModel(sequelize: Sequelize) {
    Profile.init({
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.INTEGER, allowNull: false, field: "userid" },
      username: { type: DataTypes.STRING, allowNull: false, unique: true },
      avatarUrl: { type: DataTypes.STRING(255),field: "avatarurl" },
       avatarPublicId: { type: DataTypes.STRING(255), allowNull: true, field: "avatarpublicid" },
      bio: { type: DataTypes.TEXT },
      country: { type: DataTypes.STRING(64) },
    }, { sequelize, tableName: "profiles", timestamps: true });
  }

  static associate(models: any) {
    Profile.belongsTo(models.User, { foreignKey: "userId", as: "user", onDelete: "CASCADE", onUpdate: "CASCADE" });
  }
}
