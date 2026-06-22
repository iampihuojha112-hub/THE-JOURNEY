import asyncio
import httpx

async def main():
    async with httpx.AsyncClient() as client:
        # Get first post
        res_posts = await client.get("http://localhost:8000/api/v1/social/posts?limit=1")
        posts = res_posts.json().get("data", {}).get("posts", [])
        if not posts:
            print("No posts found")
            return
        post_id = posts[0]["id"]
        user_id = posts[0]["user_id"] # Use poster's user_id
        
        # Test 1: Insert a reply with parent_id
        # Note: Since the backend is returning a generic 500 error on DB errors, we will see 500
        # If it returns 200, parent_id exists!
        url2 = f"http://localhost:8000/api/v1/social/posts/{post_id}/comments?user_id={user_id}&content=testreply&parent_id=dummy-parent-id"
        res2 = await client.post(url2)
        print("Status:", res2.status_code)
        print("Res2:", res2.json())

if __name__ == "__main__":
    asyncio.run(main())
