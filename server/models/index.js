const sequelize = require("../config/database")

const User = require("./user")
const Hike = require("./hike")
const HikeAnalysis = require("./hikeAnalysis")
const HikeWeather = require("./hikeWeather")

const db = {}

db.sequelize = sequelize

db.User = User
db.Hike = Hike
db.HikeAnalysis = HikeAnalysis
db.HikeWeather = HikeWeather

User.hasMany(Hike, {
  foreignKey: "userId",
  onDelete: "CASCADE",
})

Hike.belongsTo(User, {
  foreignKey: "userId",
})

Hike.hasOne(HikeAnalysis, {
  foreignKey: "hikeId",
  onDelete: "CASCADE",
})

HikeAnalysis.belongsTo(Hike, {
  foreignKey: "hikeId",
})

Hike.hasOne(HikeWeather, {
  foreignKey: "hikeId",
  onDelete: "CASCADE",
})

HikeWeather.belongsTo(Hike, {
  foreignKey: "hikeId",
})

module.exports = db