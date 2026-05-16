import { useEffect, useRef, useState } from "react"
import { searchLocations } from "../../api/locationApi"

const normalizeLocationsResponse = (data) => {
  if (Array.isArray(data)) return data
  if (Array.isArray(data.locations)) return data.locations
  if (Array.isArray(data.results)) return data.results
  return []
}

const getLocationLabel = (location) => {
  if (location.label) return location.label

  const parts = [
    location.name,
    location.state,
    location.country,
  ].filter(Boolean)

  return parts.join(", ")
}

const LocationSearchInput = ({
  value,
  onChange,
  onSelect,
  error,
}) => {
  const [query, setQuery] = useState(value || "")
  const [locations, setLocations] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [searchError, setSearchError] = useState("")
  const [selectedLabel, setSelectedLabel] = useState(value || "")

  const wrapperRef = useRef(null)

  useEffect(() => {
    setQuery(value || "")
  }, [value])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  useEffect(() => {
    const trimmedQuery = query.trim()

    if (trimmedQuery.length < 2) {
      setLocations([])
      setIsOpen(false)
      setSearchError("")
      return
    }

    if (trimmedQuery === selectedLabel) {
      return
    }

    const timeoutId = setTimeout(async () => {
      setLoading(true)
      setSearchError("")

      try {
        const data = await searchLocations(trimmedQuery)
        const normalizedLocations = normalizeLocationsResponse(data)

        setLocations(normalizedLocations)
        setIsOpen(true)
      } catch (error) {
        setLocations([])
        setIsOpen(false)
        setSearchError(
          error.response?.data?.message || "Не вдалося знайти локації"
        )
      } finally {
        setLoading(false)
      }
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [query, selectedLabel])

  const handleInputChange = (event) => {
    const nextValue = event.target.value

    setQuery(nextValue)
    setSelectedLabel("")
    onChange(nextValue)

    if (onSelect) {
      onSelect(null)
    }
  }

  const handleSelectLocation = (location) => {
    const label = getLocationLabel(location)

    setQuery(label)
    setSelectedLabel(label)
    setLocations([])
    setIsOpen(false)

    onChange(label)

    if (onSelect) {
      onSelect(location)
    }
  }

  return (
    <div className="location-search" ref={wrapperRef}>
      <input
        className="field"
        value={query}
        onChange={handleInputChange}
        onFocus={() => {
          if (locations.length > 0) {
            setIsOpen(true)
          }
        }}
        placeholder="Наприклад: Яремче"
        autoComplete="off"
      />

      {loading && (
        <span className="hint">
          Пошук локації...
        </span>
      )}

      {!loading && searchError && (
        <span className="error-text">
          {searchError}
        </span>
      )}

      {!loading && error && (
        <span className="error-text">
          {error}
        </span>
      )}

      {isOpen && locations.length > 0 && (
        <div className="location-dropdown">
          {locations.map((location, index) => {
            const label = getLocationLabel(location)

            return (
              <button
                key={`${label}-${index}`}
                type="button"
                className="location-option"
                onClick={() => handleSelectLocation(location)}
              >
                <strong>{label}</strong>

                <span>
                  {location.lat && location.lon
                    ? `${location.lat}, ${location.lon}`
                    : "Локація знайдена"}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default LocationSearchInput