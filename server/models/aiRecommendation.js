const { DataTypes } = require("sequelize")
const sequelize = require("../config/database")

const AiRecommendation = sequelize.define("AiRecommendation", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },

  hikeId: {
    type: DataTypes.UUID,
    allowNull: false,
  },

  content: {
    type: DataTypes.TEXT,
    allowNull: false,
  },

  model: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: "mock",
  },

  promptVersion: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: "v1",
  },
}, {
  timestamps: true,
})

module.exports = AiRecommendation