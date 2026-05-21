const { DataTypes } = require("sequelize")
const sequelize = require("../config/database")

const User = sequelize.define("User", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },

  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },

  password: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  isEmailVerified: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },

  emailVerificationCodeHash: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  emailVerificationExpiresAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },

  googleId: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
  },

  authProvider: {
    type: DataTypes.ENUM("local", "google"),
    allowNull: false,
    defaultValue: "local",
  },
}, {
  timestamps: true,
})

module.exports = User