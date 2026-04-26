const sequelize = require("../config/database")

const User = require("./user")
const Hike = require("./hike")

const db = {}

db.sequelize = sequelize

db.User = User
db.Hike = Hike

// User 1 -> many Hikes
User.hasMany(Hike, {
  foreignKey: "userId",
  onDelete: "CASCADE",
})

// Hike many -> 1 User
Hike.belongsTo(User, {
  foreignKey: "userId",
})

module.exports = db