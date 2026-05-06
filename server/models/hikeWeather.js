const { DataTypes } = require("sequelize")
const sequelize = require("../config/database")

const HikeWeather = sequelize.define("HikeWeather", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },

  hikeId: {
    type: DataTypes.UUID,
    allowNull: false,
  },

  temperature: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },

  windSpeed: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },

  precipitationProbability: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },

  humidity: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },

  condition: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  source: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: "OpenWeather",
  },
}, {
  timestamps: true,
})

module.exports = HikeWeather