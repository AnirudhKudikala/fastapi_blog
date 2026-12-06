import psycopg
from fastapi import APIRouter, Depends, HTTPException, status

from database import get_conn
from schemas import PostCreate, PostResponse

router = APIRouter(prefix="/api/posts", tags=["posts"])


@router.get("", response_model=list[PostResponse])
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


@router.post("", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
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
                (post.author, post.title, post.content),
            )
            return await cur.fetchone()


@router.get("/{post_id}", response_model=PostResponse)
async def get_post(post_id: int, conn: psycopg.AsyncConnection = Depends(get_conn)):
    async with conn.cursor() as cur:
        await cur.execute(
            """
            SELECT id, author, title, content,
                   to_char(date_posted, 'FMMonth DD, YYYY') AS date_posted
            FROM posts
            WHERE id = %s
            """,
            (post_id,),
        )
        row = await cur.fetchone()
        if row is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post Not Found")
        return row
