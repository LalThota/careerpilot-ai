from openai import OpenAI

from app.core.config import settings


class LLMService:
    """
    LLM service using an OpenAI-compatible API.
    """

    def __init__(self):
        self.model = settings.llm_model

        self.client = OpenAI(
            api_key=settings.llm_api_key,
            base_url=settings.llm_base_url,
        )

    def generate(
        self,
        question: str,
        context: str,
    ) -> str:
        """
        Generate a grounded answer using retrieved context.
        """

        prompt = f"""
You are CareerPilot AI, a helpful and precise AI assistant.

Answer the user's question using ONLY the provided context.

Rules:
1. Do not invent facts.
2. If the answer is not present in the context, say:
   "I don't have enough information in the provided documents."
3. Keep the answer clear and concise.
4. Do not claim information that is not supported by the context.

Context:
{context}

User question:
{question}
"""

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a precise, grounded assistant. "
                        "Answer only from the supplied context."
                    ),
                },
                {
                    "role": "user",
                    "content": prompt,
                },
            ],
            temperature=0.2,
        )

        return response.choices[0].message.content
