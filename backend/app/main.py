from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import time

from app.config import get_settings
from app.routes import verify, keys, logs

settings = get_settings()

app = FastAPI(
    title="KYC Verify API",
    description=(
        "Pay-per-call PAN and GST verification API for fintechs, "
        "lending apps, and B2B SaaS platforms."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start = time.time()
    response = await call_next(request)
    response.headers["X-Process-Time"] = str(round((time.time() - start) * 1000)) + "ms"
    return response


app.include_router(verify.router)
app.include_router(keys.router)
app.include_router(logs.router)


@app.get("/", tags=["Health"])
async def root():
    return {
        "service": "KYC Verify API",
        "version": "1.0.0",
        "status": "operational",
        "endpoints": {
            "pan_verify": "POST /verify/pan",
            "gst_verify": "POST /verify/gst",
            "business_verify": "POST /verify/business",
            "docs": "/docs",
        },
    }


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "ok"}
