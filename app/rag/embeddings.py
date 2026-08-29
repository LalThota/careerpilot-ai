from pathlib import Path

from sentence_transformers import SentenceTransformer


class EmbeddingService:
    """
    Generate embeddings for documents and user queries.
    """

    def __init__(
        self,
        model_name: str = "data/models/all-MiniLM-L6-v2",
    ):
        model_path = Path(model_name)

        if not model_path.exists():
            raise FileNotFoundError(
                f"Embedding model not found: {model_path}"
            )

        self.model = SentenceTransformer(
            str(model_path),
            local_files_only=True,
        )

    def embed_documents(
        self,
        texts: list[str],
    ) -> list[list[float]]:
        """
        Generate embeddings for multiple text chunks.
        """

        embeddings = self.model.encode(
            texts,
            convert_to_numpy=True,
            normalize_embeddings=True,
        )

        return embeddings.tolist()

    def embed_query(
        self,
        query: str,
    ) -> list[float]:
        """
        Generate an embedding for a user query.
        """

        embedding = self.model.encode(
            query,
            convert_to_numpy=True,
            normalize_embeddings=True,
        )

        return embedding.tolist()
