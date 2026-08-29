from pathlib import Path
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile

from app.core.dependencies import get_rag_pipeline
from app.core.rate_limit import limiter
from app.core.security import verify_api_key

router = APIRouter(
    prefix="/api/v1/documents",
    tags=["Documents"],
)


UPLOAD_DIR = Path("data/uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


@router.post(
    "/upload",
    dependencies=[Depends(verify_api_key)],
)
@limiter.limit("5/minute")
async def upload_document(
    request: Request,
    file: UploadFile = File(...),
):
    # 1. Validate filename
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Filename is required.",
        )

    # 2. Validate file extension
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported.",
        )

    # 3. Validate PDF file signature
    header = await file.read(5)

    if header != b"%PDF-":
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file.",
        )

    # Reset file position
    await file.seek(0)

    # 4. Generate unique server-side document ID
    document_id = uuid.uuid4().hex

    # Never use the original filename as the server filename
    safe_filename = f"{document_id}.pdf"
    file_path = UPLOAD_DIR / safe_filename

    # 5. Save file while enforcing size limit
    total_size = 0

    try:
        with file_path.open("wb") as buffer:
            while True:
                chunk = await file.read(1024 * 1024)

                if not chunk:
                    break

                total_size += len(chunk)

                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File size exceeds the 10 MB limit.",
                    )

                buffer.write(chunk)

        # 6. Get RAG pipeline
        pipeline = get_rag_pipeline()

        # 7. Process and index document
        chunks_count = pipeline.ingest_document(
            file_path=str(file_path),
            source=file.filename,
            document_id=document_id,
        )

        # 8. Return successful response
        return {
            "message": "Document uploaded and indexed successfully.",
            "filename": file.filename,
            "document_id": document_id,
            "chunks": chunks_count,
        }

    except HTTPException:
        file_path.unlink(missing_ok=True)
        raise

    except Exception as exc:
        # Delete partially saved file
        file_path.unlink(missing_ok=True)

        # Log the real error in the server terminal
        print(
            f"Document processing error: "
            f"{type(exc).__name__}: {exc}"
        )

        # Do not expose internal error details to the client
        raise HTTPException(
            status_code=500,
            detail="Failed to process the uploaded document.",
        )

    finally:
        await file.close()
