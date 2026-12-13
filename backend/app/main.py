from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .seeds.seed_all import seed
from .routers import dashboard, execution, patterns, problems


@asynccontextmanager
async def lifespan(app):
    seed()
    yield


app = FastAPI(title="TreeLock", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
for mod in (dashboard, execution, patterns, problems):
    app.include_router(mod.router, prefix="/api")
