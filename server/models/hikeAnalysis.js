const { DataTypes } = require("sequelize")
const sequelize = require("../config/database")

const HikeAnalysis = sequelize.define("HikeAnalysis", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },

  hikeId: {
    type: DataTypes.UUID,
    allowNull: false,
  },

  difficulty: {
    type: DataTypes.ENUM("low", "medium", "high"),
    allowNull: false,
  },

  riskLevel: {
    type: DataTypes.ENUM("low", "medium", "high"),
    allowNull: false,
  },

  warnings: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: [],
  },
}, {
  timestamps: true,
})

module.exports = HikeAnalysis