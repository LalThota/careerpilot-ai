from fastapi import APIRouter, Depends, HTTPException, Request

from app.core.dependencies import get_rag_pipeline
from app.core.rate_limit import limiter
from app.core.security import verify_api_key
from app.models.chat import ChatRequest, ChatResponse


router = APIRouter(
    prefix="/api/v1",
    tags=["Chat"],
)


@router.post(
    "/chat",
    response_model=ChatResponse,
    dependencies=[Depends(verify_api_key)],
)
@limiter.limit("20/minute")
def chat(request: Request, request_body: ChatRequest):
    try:
        pipeline = get_rag_pipeline()

        result = pipeline.ask(
            question=request_body.question,
            document_id=request_body.document_id,
            top_k=5,
        )

        return ChatResponse(
            answer=result["answer"],
            sources=result["sources"],
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="An internal error occurred while processing the request.",
        )
