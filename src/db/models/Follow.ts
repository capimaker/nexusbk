import { DataTypes, Model, Sequelize } from "sequelize";
import type { InferAttributes, InferCreationAttributes, CreationOptional } from "sequelize";

export class Follow extends Model<InferAttributes<Follow>, InferCreationAttributes<Follow>> {
  declare id: CreationOptional<number>;
  declare followerId: number;
  declare followingId: number;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initModel(sequelize: Sequelize) {
    Follow.init({
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      followerId: { type: DataTypes.INTEGER, allowNull: false, field: "follower_id" },
      followingId:{ type: DataTypes.INTEGER, allowNull: false, field: "following_id" },
      createdAt:  { type: DataTypes.DATE, allowNull: false, field: "createdat"  },
      updatedAt:  { type: DataTypes.DATE, allowNull: false, field: "updatedat"  },
    }, {
      sequelize,
      tableName: "follows",
      timestamps: true,
      createdAt: "createdat",   
      updatedAt: "updatedat"
    });
  }

  static associate(models: any) {
    // Relaciones útiles para obtener seguidores y seguidos
    Follow.belongsTo(models.User, { as: "follower",  foreignKey: "followerId" });
    Follow.belongsTo(models.User, { as: "following", foreignKey: "followingId" });
  }
}
