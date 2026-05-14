const { DataTypes } = require("sequelize")
const sequelize = require("../config/database")

const ChecklistItem = sequelize.define("ChecklistItem", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },

  hikeId: {
    type: DataTypes.UUID,
    allowNull: false,
  },

  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  reason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  category: {
    type: DataTypes.ENUM(
      "basic",
      "weather",
      "safety",
      "navigation",
      "food",
      "clothing",
      "custom"
    ),
    allowNull: false,
    defaultValue: "custom",
  },

  source: {
    type: DataTypes.ENUM("system", "user"),
    allowNull: false,
    defaultValue: "user",
  },

  isRequired: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },

  isCompleted: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
}, {
  timestamps: true,
})

module.exports = ChecklistItem