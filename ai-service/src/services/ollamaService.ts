import type { ItemForAI } from "../types.js";

const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://localhost:11434";
const MODEL = process.env.OLLAMA_MODEL ?? "llama3";

type OllamaResponse = {
  response: string;
};

export const generateDescription = async (item: ItemForAI): Promise<string> => {
  const prompt = `Напиши на русском языке. Нужно очень кратко. Улучши текущее описание товара:
Название: ${item.title}
Категория: ${item.category}
Характеристики: ${JSON.stringify(item.params)}
${item.description ? `Текущее описание: ${item.description}` : ""}. В описании - не более 20 слов. В формате связного текста, без списков`;

  const response = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      prompt,
      stream: false,
      options: { temperature: 0.7 },
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama error: ${response.status}`);
  }

  const data = (await response.json()) as OllamaResponse;
  return data.response;
};

export const suggestPrice = async (item: ItemForAI): Promise<string> => {
  const categories: Record<string, string> = {
    real_estate:
      "Недвижимость. Оцени полную стоимость продажи объекта. Площадь area указана в м².",
    auto: "Автомобили. Учитывай год выпуска, пробег mileage в км и характеристики автомобиля.",
    electronics: "Электроника. Учитывай модель и состояние устройства.",
  };
  const params = Object.fromEntries(
    Object.entries(item.params ?? {}).filter(
      ([, value]) =>
        value != null && (typeof value !== "string" || value.trim() !== ""),
    ),
  );
  const price = item.price;
  const listedPrice =
    typeof price === "number" && Number.isFinite(price) && price > 0
      ? `${price} ₽`
      : "не указана";
  const prompt = `Дай ориентировочную оценку стоимости объявления в рублях.
Категория: ${categories[item.category] ?? item.category}
Название: ${item.title}
Характеристики: ${JSON.stringify(params)}
Описание: ${item.description?.trim() || "не указано"}
Цена продавца, только для справки: ${listedPrice}

В ответе не пиши ничего кроме диапазона стоимости и пояснения.

Используй указанные сведения. Цена продавца сама по себе не подтверждает оценку.
У тебя нет актуальных данных о сделках и похожих объявлениях. Назови результат приблизительной подсказкой.
Если сведений недостаточно для обоснованного диапазона, перечисли недостающие данные без чисел.
Если оценка возможна, выведи диапазон в таком формате:
- [средняя цена], диапазон: [нижняя граница] – [верхняя граница] ₽ — [пояснение]`;

  const response = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      prompt,
      stream: false,
      options: { temperature: 0.7 },
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama error: ${response.status}`);
  }

  const data = (await response.json()) as OllamaResponse;
  return data.response;
};
