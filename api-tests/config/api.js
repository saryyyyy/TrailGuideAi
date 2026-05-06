require("dotenv").config()

const axios = require("axios")

const API_URL = process.env.API_URL || "http://localhost:5000/api"

const api = axios.create({
  baseURL: API_URL,
  validateStatus: () => true,
})

module.exports = api