from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="User's question",
    )


class Source(BaseModel):
    source: str
    chunk_id: int


class ChatResponse(BaseModel):
    answer: str
    sources: list[Source]
