export const categoryLabels = {
  basic: "Базове",
  weather: "Погода",
  safety: "Безпека",
  navigation: "Навігація",
  food: "Їжа",
  clothing: "Одяг",
  custom: "Власне",
}

export const categoryBadgeClasses = {
  basic: "category-basic",
  weather: "category-weather",
  safety: "category-safety",
  navigation: "category-navigation",
  food: "category-food",
  clothing: "category-clothing",
  custom: "category-custom",
}

export const translateChecklistTitle = (title) => {
  const titles = {
    "Water": "Вода",
    "Extra water": "Додатковий запас води",
    "Snacks": "Перекус",
    "Phone": "Телефон",
    "Power bank": "Павербанк",
    "First aid kit": "Аптечка",
    "Raincoat": "Дощовик",
    "Warm clothes": "Теплий одяг",
    "Windproof jacket": "Вітрозахисна куртка",
    "Trekking poles": "Трекінгові палиці",
    "Headlamp": "Налобний ліхтар",
    "Offline map": "Офлайн-карта",
    "GPS navigator": "GPS-навігатор",
    "Emergency blanket": "Аварійне термопокривало",
  }

  return titles[title] || title
}

export const translateChecklistReason = (reason) => {
  if (!reason) return ""

  const reasons = {
    "Basic safety equipment": "Базове спорядження для безпеки",
    "Required for communication and navigation": "Потрібен для зв’язку та навігації",
    "Long hikes may finish after dark": "Тривалий маршрут може завершитися після заходу сонця",
    "High difficulty route": "Маршрут має високу складність",
    "High elevation gain": "Маршрут має значний набір висоти",
    "Long distance": "Маршрут має велику дистанцію",
    "Long distance hike": "Похід має велику дистанцію",
    "Long hike duration": "Похід має значну тривалість",
    "Rainy or stormy weather": "Можливий дощ або гроза",
    "Low temperature": "Очікується низька температура",
    "Very low temperature": "Очікується дуже низька температура",
    "High temperature": "Очікується висока температура",
    "Strong wind": "Очікується сильний вітер",
    "Very strong wind": "Очікується дуже сильний вітер",
    "High humidity": "Очікується висока вологість",
    "Snowy weather": "Можливий сніг",
    "Reduced visibility": "Можлива знижена видимість",
    "Route may be difficult for beginners": "Маршрут може бути складним для початківця",
    "Required for hydration": "Потрібна для підтримання водного балансу",
    "Extra energy for long route": "Додаткова енергія для тривалого маршруту",
    "Useful for navigation": "Корисно для навігації",
    "Important for emergency situations": "Потрібно для аварійних ситуацій",
    "High risk route": "Маршрут підвищеного ризику",
    "Recommended in case phone battery runs out": "Рекомендується на випадок, якщо розрядиться акумулятор телефону",
    "Additional energy required": "Необхідна додаткова енергія",
    "Recommended for steep elevation gain": "Рекомендується для підйому з великим перепадом висот",
    "Low temperature expected": "Очікується зниження температури",
    "Hydration is required for any hike": "Під час будь-якого походу необхідно пити воду",
    "": "",
    "": "",
  }

  return reasons[reason] || reason
}

export const sortChecklistItems = (items) => {
  return [...items].sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) {
      return a.isCompleted ? 1 : -1
    }

    if (a.isRequired !== b.isRequired) {
      return a.isRequired ? -1 : 1
    }

    if (a.source !== b.source) {
      return a.source === "system" ? -1 : 1
    }

    return a.title.localeCompare(b.title)
  })
}