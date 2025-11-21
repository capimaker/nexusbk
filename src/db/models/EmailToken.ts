import { DataTypes, Model, Sequelize } from "sequelize";
import type { InferAttributes, InferCreationAttributes, CreationOptional } from "sequelize";

export class EmailToken extends Model<
  InferAttributes<EmailToken>,
  InferCreationAttributes<EmailToken>
> {
  declare id: CreationOptional<number>;
  declare userId: number;
  declare tokenHash: string;        // sha256 hex
  declare kind: "VERIFY" | "RESET";
  declare expiresAt: Date;
  declare usedAt: Date | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initModel(sequelize: Sequelize) {
    EmailToken.init(
      {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        userId: { type: DataTypes.INTEGER, allowNull: false },
        tokenHash: { type: DataTypes.STRING(64), allowNull: false, unique: true },
        kind: { type: DataTypes.ENUM("VERIFY", "RESET"), allowNull: false },
        expiresAt: { type: DataTypes.DATE, allowNull: false },
        usedAt: { type: DataTypes.DATE, allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
        updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      },
      { sequelize, tableName: "email_tokens", timestamps: true }
    );
  }

  static associate(models: any) {
    EmailToken.belongsTo(models.User, { foreignKey: "userId", as: "user", onDelete: "CASCADE" });
  }
}
