import psycopg
from fastapi import FastAPI, Request, HTTPException, status, Depends
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from database import get_conn, lifespan
from schemas import PostResponse, PostCreate

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/posts", response_model=list[PostResponse])
async def get_posts(conn: psycopg.AsyncConnection = Depends(get_conn)):
    async with conn.cursor() as cur:
        await cur.execute(
            """
            SELECT id, author, title, content,
                   to_char(date_posted, 'FMMonth DD, YYYY') AS date_posted
            FROM posts
            ORDER BY date_posted DESC
            """
        )
        return await cur.fetchall()


@app.post(
    "/api/posts",
    response_model=PostResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_post(post: PostCreate, conn: psycopg.AsyncConnection = Depends(get_conn)):
    async with conn.transaction():
        async with conn.cursor() as cur:
            await cur.execute(
                """
                INSERT INTO posts (author, title, content)
                VALUES (%s, %s, %s)
                RETURNING id, author, title, content,
                          to_char(date_posted, 'FMMonth DD, YYYY') AS date_posted
                """,
                (post.author, post.title, post.content)
            )
            return await cur.fetchone()


@app.get("/api/posts/{post_id}", response_model=PostResponse)
async def get_post(post_id: int, conn: psycopg.AsyncConnection = Depends(get_conn)):
    async with conn.cursor() as cur:
        await cur.execute(
            """
            SELECT id, author, title, content,
                   to_char(date_posted, 'FMMonth DD, YYYY') AS date_posted
            FROM posts
            WHERE id = %s
            """,
            (post_id,)
        )
        row = await cur.fetchone()
        if row is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post Not Found")
        return row


@app.exception_handler(StarletteHTTPException)
def general_http_exception_handler(request: Request, exception: StarletteHTTPException):
    message = (
        exception.detail
        if exception.detail
        else "An error occurred. Please check your request and try again."
    )
    return JSONResponse(
        status_code=exception.status_code,
        content={"detail": message},
    )


@app.exception_handler(RequestValidationError)
def validation_exception_handler(request: Request, exception: RequestValidationError):
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        content={"detail": exception.errors()},
    )
