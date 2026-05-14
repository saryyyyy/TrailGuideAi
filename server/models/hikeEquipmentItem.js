const { DataTypes } = require("sequelize")
const sequelize = require("../config/database")

const HikeEquipmentItem = sequelize.define("HikeEquipmentItem", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },

  hikeId: {
    type: DataTypes.UUID,
    allowNull: false,
  },

  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  reason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  isRequired: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
}, {
  timestamps: true,
})

module.exports = HikeEquipmentItem