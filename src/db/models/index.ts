import { sequelize } from "../../config/database.js";
import { User } from "./User.js";
import { Profile } from "./Profile.js";
import { Follow } from "./Follow.js";
import { Post } from "./Post.js";
import { Like } from "./Like.js";
import { Comment } from "./Comment.js";
import { EmailToken } from "./EmailToken.js";

const models = { User, Profile, Follow, Post, Like, Comment, EmailToken };

User.initModel(sequelize);
Profile.initModel(sequelize);
Follow.initModel(sequelize);
Post.initModel(sequelize);
Like.initModel(sequelize);
Comment.initModel(sequelize);
EmailToken.initModel(sequelize);

User.associate(models);
Profile.associate(models);
Follow.associate(models);
Post.associate(models);
Like.associate(models);
Comment.associate(models);
EmailToken.associate(models);

//User.hasOne(Profile, { as: "profile", foreignKey: "userId", onDelete: "CASCADE" });
//Profile.belongsTo(User, { as: "user", foreignKey: "userId", onDelete: "CASCADE" });

User.belongsToMany(User, {
  through: Follow,
  as: "followings",
  foreignKey: "followerId",
  otherKey: "followingId",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
User.belongsToMany(User, {
  through: Follow,
  as: "followers",
  foreignKey: "followingId",
  otherKey: "followerId",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

User.hasMany(Post, { as: "posts", foreignKey: "userId" });

User.hasMany(Like, { as: "likes", foreignKey: "userId" });
Post.hasMany(Like, { as: "likes", foreignKey: "postId" });

User.hasMany(Comment, { as: "comments", foreignKey: "userId" });
Post.hasMany(Comment, { as: "comments", foreignKey: "postId" });

export default models;
