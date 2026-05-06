const { searchLocations } = require("../services/locationService")

exports.searchLocations = async (req, res) => {
  try {
    const { query } = req.query

    if (!query) {
      return res.status(400).json({
        message: "Query is required",
      })
    }

    const locations = await searchLocations(query, 5)

    res.status(200).json({
      locations,
    })
  } catch (error) {
    res.status(500).json({
      message: error.message,
    })
  }
}