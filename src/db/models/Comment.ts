import { DataTypes, Model, Sequelize } from "sequelize";
import type { InferAttributes, InferCreationAttributes, CreationOptional } from "sequelize";

export class Comment extends Model<InferAttributes<Comment>, InferCreationAttributes<Comment>> {
  declare id: CreationOptional<number>;
  declare userId: number;
  declare postId: number;
  declare content: string;

  static initModel(sequelize: Sequelize) {
    Comment.init(
      {
        id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        userId:   { type: DataTypes.INTEGER, allowNull: false, field: "user_id" },
        postId:   { type: DataTypes.INTEGER, allowNull: false, field: "post_id" },
        content:  { type: DataTypes.TEXT, allowNull: false, field: "content" },
      },
      {
        sequelize,
        tableName: "comments",
        timestamps: true,
        createdAt: "createdat",
        updatedAt: "updatedat",
      }
    );
  }

  static associate(models: any) {
    Comment.belongsTo(models.User, { as: "author", foreignKey: "userId" });
    Comment.belongsTo(models.Post, { as: "post", foreignKey: "postId" });
  }
}
