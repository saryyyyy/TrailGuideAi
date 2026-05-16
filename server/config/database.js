require("dotenv").config()

const { Sequelize } = require("sequelize")

const databaseUrl = process.env.DATABASE_URL

const isLocalDatabaseUrl =
  databaseUrl &&
  (databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1"))

const sequelize = databaseUrl
  ? new Sequelize(databaseUrl, {
      dialect: "postgres",
      logging: false,
      dialectOptions: isLocalDatabaseUrl
        ? {}
        : {
            ssl: {
              require: true,
              rejectUnauthorized: false,
            },
          },
    })
  : new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 5432,
        dialect: "postgres",
        logging: false,
        
      }
    )

module.exports = sequelize