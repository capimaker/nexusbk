import { DataTypes, Model, Sequelize } from "sequelize";
import type { InferAttributes, InferCreationAttributes, CreationOptional } from "sequelize";

export class Like extends Model<InferAttributes<Like>, InferCreationAttributes<Like>> {
  declare id: CreationOptional<number>;
  declare userId: number;
  declare postId: number;

  static initModel(sequelize: Sequelize) {
    Like.init(
      {
        id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        userId:   { type: DataTypes.INTEGER, allowNull: false, field: "user_id" },
        postId:   { type: DataTypes.INTEGER, allowNull: false, field: "post_id" },
        // timestamps automáticos (no declarar como atributos)
      },
      {
        sequelize,
        tableName: "likes",
        timestamps: true,
        createdAt: "createdat",
        updatedAt: "updatedat"
      }
    );
  }

  static associate(models: any) {
    Like.belongsTo(models.User, { as: "user", foreignKey: "userId" });
    Like.belongsTo(models.Post, { as: "post", foreignKey: "postId" });
  }
}
