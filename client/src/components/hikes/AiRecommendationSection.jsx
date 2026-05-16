import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  generateAiRecommendation,
  getAiRecommendationByHikeId,
} from "../../api/aiRecommendationApi"

import { useToast } from "../../context/ToastContext"

const getRecommendationFromResponse = (data) => {
  return (
    data?.recommendation ||
    data?.aiRecommendation ||
    data?.AiRecommendation ||
    data ||
    null
  )
}

const toast = useToast()

const AiRecommendationSection = ({ hikeId }) => {
  const queryClient = useQueryClient()

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["ai-recommendation", hikeId],
    queryFn: () => getAiRecommendationByHikeId(hikeId),
    enabled: Boolean(hikeId),
    retry: false,
  })

  const recommendation = getRecommendationFromResponse(data)

    const generateMutation = useMutation({
    mutationFn: () => generateAiRecommendation(hikeId),
    onSuccess: (responseData) => {
        queryClient.setQueryData(["ai-recommendation", hikeId], responseData)
        toast.success("AI-рекомендацію сформовано")
    },
    onError: (error) => {
        toast.error(
        error?.response?.data?.message ||
            "Не вдалося згенерувати AI-рекомендацію"
        )
    },
    })

  const generatedRecommendation = getRecommendationFromResponse(
    generateMutation.data
  )

  const activeRecommendation = generatedRecommendation || recommendation

  const isNotFound =
    isError &&
    (error?.response?.status === 404 ||
      error?.response?.data?.message?.toLowerCase?.().includes("not found"))

  return (
    <section className="screen" id="ai">
      <div className="ai-card">
        <div className="ai-card-header">
          <div>
            <div className="eyebrow ai-eyebrow">Gemini API</div>

            <h2>AI-рекомендація</h2>

            <p>
              Персональна порада для походу на основі маршруту, погоди,
              складності, ризиків і поточного чек-листа.
            </p>
          </div>

          <button
            className="btn btn-primary ai-action"
            type="button"
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
          >
            {generateMutation.isPending
              ? "Генерація..."
              : activeRecommendation
                ? "Оновити рекомендацію"
                : "Згенерувати рекомендацію"}
          </button>
        </div>

        {generateMutation.isError && (
          <div className="alert alert-error" style={{ marginTop: 18 }}>
            {generateMutation.error?.response?.data?.message ||
              "Не вдалося згенерувати AI-рекомендацію"}
          </div>
        )}

        <div className="ai-card-body">
          <div className="ai-summary">
            <div className="ai-summary-icon">▲</div>

            <div>
              <h3>Що враховує AI</h3>

              <div className="ai-factors">
                <span>Дистанція</span>
                <span>Набір висоти</span>
                <span>Погода</span>
                <span>Ризики</span>
                <span>Чек-лист</span>
              </div>
            </div>
          </div>

          <div className="ai-output">
            {isLoading && (
              <div className="ai-empty">
                <strong>Перевіряємо наявну рекомендацію...</strong>
                <p>
                  Якщо рекомендація вже була створена, вона з’явиться тут.
                </p>
              </div>
            )}

            {isNotFound && !activeRecommendation && (
              <div className="ai-empty">
                <strong>Рекомендацію ще не створено</strong>
                <p>
                  Натисніть кнопку генерації, щоб отримати коротку підказку
                  перед стартом маршруту.
                </p>
              </div>
            )}

            {isError && !isNotFound && !activeRecommendation && (
              <div className="alert alert-error">
                {error?.response?.data?.message ||
                  "Не вдалося завантажити AI-рекомендацію"}
              </div>
            )}

            {activeRecommendation && (
              <div className="ai-result">
                <div className="ai-meta">
                  <span>
                    Модель:{" "}
                    <strong>{activeRecommendation.model || "Gemini"}</strong>
                  </span>

                  {activeRecommendation.promptVersion && (
                    <span>
                      Prompt:{" "}
                      <strong>{activeRecommendation.promptVersion}</strong>
                    </span>
                  )}
                </div>

                <div className="ai-text">
                  {activeRecommendation.content}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default AiRecommendationSection