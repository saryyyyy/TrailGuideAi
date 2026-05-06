const { DataTypes } = require("sequelize")
const sequelize = require("../config/database")

const Hike = sequelize.define("Hike", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },

  userId: {
    type: DataTypes.UUID,
    allowNull: false,
  },

  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  // То, что ввёл пользователь
  location: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  // Нормализованное название из OpenWeather Geocoding
  resolvedLocation: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  country: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  latitude: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },

  longitude: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },

  hikeStartDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },

  hikeEndDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },

  distanceKm: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },

  elevationGainM: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

  durationHours: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },

  experienceLevel: {
    type: DataTypes.ENUM("beginner", "intermediate", "advanced"),
    allowNull: false,
    defaultValue: "beginner",
  },

  status: {
    type: DataTypes.ENUM("preparing", "started", "finished", "deleted"),
    allowNull: false,
    defaultValue: "preparing",
  },
}, {
  timestamps: true,
})

module.exports = Hike