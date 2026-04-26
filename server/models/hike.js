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
    allowNull: false
  },

  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
    location: {
    type: DataTypes.STRING,
    allowNull: false,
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