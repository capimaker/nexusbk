import { DataTypes, Model, Sequelize } from "sequelize";
import type { InferAttributes, InferCreationAttributes, CreationOptional } from "sequelize";
import type { NonAttribute } from "sequelize";
import type { User } from "./User.js";

export class Post extends Model<InferAttributes<Post>, InferCreationAttributes<Post>> {
  declare id: CreationOptional<number>;
  declare userId: number;
  declare content: string;
  declare imageUrl: CreationOptional<string | null>;
  declare createdAt:CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare author?: NonAttribute<User>;
  declare imagePublicId: string | null;


  static initModel(sequelize: Sequelize) {
    Post.init({
      id:        { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      userId:    { type: DataTypes.INTEGER, allowNull: false, field: "user_id" },
      content:   { type: DataTypes.TEXT,    allowNull: false, field: "content" },
      imageUrl:  { type: DataTypes.STRING(255), allowNull: true, field: "imageurl" },
      imagePublicId:{ type: DataTypes.STRING(255), allowNull: true, field: "imagepublicid" },
      createdAt: { type: DataTypes.DATE, allowNull: false, field: "createdat", defaultValue: DataTypes.NOW },
      updatedAt: { type: DataTypes.DATE, allowNull: false, field: "updatedat", defaultValue: DataTypes.NOW },

    }, {
      sequelize,
      tableName: "posts",
      timestamps: true, 
      paranoid: true,
      deletedAt: "deletedAt",         
      createdAt: "createdat",    
      updatedAt: "updatedat"
    });
  }

  static associate(models: any) {
    Post.belongsTo(models.User, { as: "author", foreignKey: "userId", onDelete: "CASCADE", onUpdate: "CASCADE" });
  }
}
