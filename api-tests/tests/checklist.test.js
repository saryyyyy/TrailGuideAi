const api = require("../config/api")
const { registerAndLoginUser } = require("../helpers/authHelper")
const { createHike } = require("../helpers/hikeHelper")

describe("Checklist API", () => {
  let userOneToken
  let userTwoToken
  let hikeId
  let userChecklistItemId
  let systemChecklistItemId

  beforeAll(async () => {
    const userOne = await registerAndLoginUser()
    const userTwo = await registerAndLoginUser()

    userOneToken = userOne.token
    userTwoToken = userTwo.token

    const { response } = await createHike(userOneToken, {
      title: "Checklist test hike",
      location: "Yaremche,UA",
      distanceKm: 14,
      elevationGainM: 700,
      durationHours: 6,
      experienceLevel: "beginner",
    })

    expect(response.status).toBe(201)
    expect(response.data).toHaveProperty("hike")

    hikeId = response.data.hike.id
  })

  test("GET /hikes/:hikeId/checklist - should reject request without token", async () => {
    const response = await api.get(`/hikes/${hikeId}/checklist`)

    expect([401, 403]).toContain(response.status)
  })

  test("GET /hikes/:hikeId/checklist - should reject invalid hike id", async () => {
    const response = await api.get("/hikes/not-a-valid-uuid/checklist", {
      headers: {
        Authorization: `Bearer ${userOneToken}`,
      },
    })

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
    expect(response.data.message).toBe("Invalid hike id")
  })

  test("GET /hikes/:hikeId/checklist - should return system checklist for hike", async () => {
    const response = await api.get(`/hikes/${hikeId}/checklist`, {
      headers: {
        Authorization: `Bearer ${userOneToken}`,
      },
    })

    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty("checklist")
    expect(Array.isArray(response.data.checklist)).toBe(true)
    expect(response.data.checklist.length).toBeGreaterThan(0)

    const systemItem = response.data.checklist.find(
      (item) => item.source === "system"
    )

    expect(systemItem).toBeTruthy()
    expect(systemItem).toHaveProperty("id")
    expect(systemItem).toHaveProperty("title")
    expect(systemItem).toHaveProperty("category")
    expect(systemItem).toHaveProperty("isRequired")
    expect(systemItem).toHaveProperty("isCompleted")
    expect(systemItem.source).toBe("system")
    expect(systemItem.isCompleted).toBe(false)

    systemChecklistItemId = systemItem.id
  })

test("GET /hikes/:hikeId/checklist - should return 404 for unknown hike", async () => {
  const unknownHikeId = "11111111-1111-4111-8111-111111111111"

  const response = await api.get(
    `/hikes/${unknownHikeId}/checklist`,
    {
      headers: {
        Authorization: `Bearer ${userOneToken}`,
      },
    }
  )

  expect(response.status).toBe(404)
  expect(response.data).toHaveProperty("message")
  expect(response.data.message).toBe("Hike hasn't been found")
})

  test("GET /hikes/:hikeId/checklist - should not allow access to another user's hike", async () => {
    const response = await api.get(`/hikes/${hikeId}/checklist`, {
      headers: {
        Authorization: `Bearer ${userTwoToken}`,
      },
    })

    expect(response.status).toBe(404)
    expect(response.data).toHaveProperty("message")
    expect(response.data.message).toBe("Hike hasn't been found")
  })

  test("POST /hikes/:hikeId/checklist - should reject request without token", async () => {
    const response = await api.post(`/hikes/${hikeId}/checklist`, {
      title: "Test item without token",
    })

    expect([401, 403]).toContain(response.status)
  })

  test("POST /hikes/:hikeId/checklist - should reject invalid hike id", async () => {
    const response = await api.post(
      "/hikes/not-a-valid-uuid/checklist",
      {
        title: "Invalid hike id item",
      },
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
    expect(response.data.message).toBe("Invalid hike id")
  })

  test("POST /hikes/:hikeId/checklist - should reject empty title", async () => {
    const response = await api.post(
      `/hikes/${hikeId}/checklist`,
      {
        title: "",
        reason: "Invalid item without title",
        category: "custom",
        isRequired: true,
      },
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
    expect(response.data.message).toBe("Checklist item title is required")
  })

  test("POST /hikes/:hikeId/checklist - should reject invalid category", async () => {
    const response = await api.post(
      `/hikes/${hikeId}/checklist`,
      {
        title: "Invalid category item",
        reason: "Testing invalid category",
        category: "wrong-category",
        isRequired: true,
      },
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
    expect(response.data.message).toBe("Invalid checklist category")
  })

  test("POST /hikes/:hikeId/checklist - should create user checklist item", async () => {
    const response = await api.post(
      `/hikes/${hikeId}/checklist`,
      {
        title: "Charge camera batteries",
        reason: "I want to take photos during the hike",
        category: "custom",
        isRequired: false,
      },
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(201)
    expect(response.data).toHaveProperty("checklistItem")

    const item = response.data.checklistItem

    expect(item).toHaveProperty("id")
    expect(item.hikeId).toBe(hikeId)
    expect(item.title).toBe("Charge camera batteries")
    expect(item.reason).toBe("I want to take photos during the hike")
    expect(item.category).toBe("custom")
    expect(item.source).toBe("user")
    expect(item.isRequired).toBe(false)
    expect(item.isCompleted).toBe(false)

    userChecklistItemId = item.id
  })

  test("POST /hikes/:hikeId/checklist - should not allow adding item to another user's hike", async () => {
    const response = await api.post(
      `/hikes/${hikeId}/checklist`,
      {
        title: "Unauthorized item",
        category: "custom",
      },
      {
        headers: {
          Authorization: `Bearer ${userTwoToken}`,
        },
      }
    )

    expect(response.status).toBe(404)
    expect(response.data.message).toBe("Hike hasn't been found")
  })

  test("PATCH /checklist/:itemId - should reject request without token", async () => {
    const response = await api.patch(`/checklist/${userChecklistItemId}`, {
      isCompleted: true,
    })

    expect([401, 403]).toContain(response.status)
  })

  test("PATCH /checklist/:itemId - should reject invalid item id", async () => {
    const response = await api.patch(
      "/checklist/not-a-valid-uuid",
      {
        isCompleted: true,
      },
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
    expect(response.data.message).toBe("Invalid checklist item id")
  })

  test("PATCH /checklist/:itemId - should mark item as completed", async () => {
    const response = await api.patch(
      `/checklist/${userChecklistItemId}`,
      {
        isCompleted: true,
      },
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty("checklistItem")
    expect(response.data.checklistItem.id).toBe(userChecklistItemId)
    expect(response.data.checklistItem.isCompleted).toBe(true)
  })

  test("PATCH /checklist/:itemId - should update checklist item fields", async () => {
    const response = await api.patch(
      `/checklist/${userChecklistItemId}`,
      {
        title: "Charge phone and camera",
        reason: "Needed for navigation and photos",
        category: "navigation",
        isRequired: true,
        isCompleted: false,
      },
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(200)

    const item = response.data.checklistItem

    expect(item.id).toBe(userChecklistItemId)
    expect(item.title).toBe("Charge phone and camera")
    expect(item.reason).toBe("Needed for navigation and photos")
    expect(item.category).toBe("navigation")
    expect(item.isRequired).toBe(true)
    expect(item.isCompleted).toBe(false)
  })

  test("PATCH /checklist/:itemId - should reject empty title", async () => {
    const response = await api.patch(
      `/checklist/${userChecklistItemId}`,
      {
        title: "",
      },
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(400)
    expect(response.data.message).toBe("Checklist item title cannot be empty")
  })

  test("PATCH /checklist/:itemId - should reject invalid category", async () => {
    const response = await api.patch(
      `/checklist/${userChecklistItemId}`,
      {
        category: "wrong-category",
      },
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(400)
    expect(response.data.message).toBe("Invalid checklist category")
  })

  test("PATCH /checklist/:itemId - should not allow updating another user's checklist item", async () => {
    const response = await api.patch(
      `/checklist/${userChecklistItemId}`,
      {
        isCompleted: true,
      },
      {
        headers: {
          Authorization: `Bearer ${userTwoToken}`,
        },
      }
    )

    expect(response.status).toBe(404)
    expect(response.data.message).toBe("Checklist item hasn't been found")
  })

  test("PATCH /checklist/:itemId - should allow marking system item as completed", async () => {
    const response = await api.patch(
      `/checklist/${systemChecklistItemId}`,
      {
        isCompleted: true,
      },
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(200)
    expect(response.data.checklistItem.id).toBe(systemChecklistItemId)
    expect(response.data.checklistItem.source).toBe("system")
    expect(response.data.checklistItem.isCompleted).toBe(true)
  })

  test("DELETE /checklist/:itemId - should reject request without token", async () => {
    const response = await api.delete(`/checklist/${userChecklistItemId}`)

    expect([401, 403]).toContain(response.status)
  })

  test("DELETE /checklist/:itemId - should reject invalid item id", async () => {
    const response = await api.delete("/checklist/not-a-valid-uuid", {
      headers: {
        Authorization: `Bearer ${userOneToken}`,
      },
    })

    expect(response.status).toBe(400)
    expect(response.data.message).toBe("Invalid checklist item id")
  })

  test("DELETE /checklist/:itemId - should not allow deleting another user's checklist item", async () => {
    const response = await api.delete(`/checklist/${userChecklistItemId}`, {
      headers: {
        Authorization: `Bearer ${userTwoToken}`,
      },
    })

    expect(response.status).toBe(404)
    expect(response.data.message).toBe("Checklist item hasn't been found")
  })

  test("DELETE /checklist/:itemId - should delete user checklist item", async () => {
    const response = await api.delete(`/checklist/${userChecklistItemId}`, {
      headers: {
        Authorization: `Bearer ${userOneToken}`,
      },
    })

    expect(response.status).toBe(200)
    expect(response.data.message).toBe("Checklist item has been deleted")
  })

  test("PATCH /checklist/:itemId - should return 404 for deleted checklist item", async () => {
    const response = await api.patch(
      `/checklist/${userChecklistItemId}`,
      {
        isCompleted: true,
      },
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(404)
    expect(response.data.message).toBe("Checklist item hasn't been found")
  })

  test("GET /hikes/:hikeId/checklist - deleted item should not be present", async () => {
    const response = await api.get(`/hikes/${hikeId}/checklist`, {
      headers: {
        Authorization: `Bearer ${userOneToken}`,
      },
    })

    expect(response.status).toBe(200)

    const deletedItem = response.data.checklist.find(
      (item) => item.id === userChecklistItemId
    )

    expect(deletedItem).toBeUndefined()
  })
})