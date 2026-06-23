from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- MOCK DATABASES ---
posts_db = [
    {"id": 1, "author": "Farmer_Rajesh", "content": "Mustard crops are looking great this season!", "likes": 15},
    {"id": 2, "author": "Aman Yadav", "content": "How to get a subsidy for a solar pump in Haryana?", "likes": 5}
]

# Includes a few mock users so your Discover tab isn't empty!
users_db = {
    "Farmer_Rajesh": {"followers": [], "following": []},
    "Aman Yadav": {"followers": [], "following": []},
    "Vikram_Singh": {"followers": [], "following": []},
    "Priya_Agri": {"followers": [], "following": []}
}

messages_db = []

# --- MODELS ---
class Post(BaseModel):
    author: str
    content: str

class Message(BaseModel):
    sender: str
    receiver: str
    text: str

class FollowReq(BaseModel):
    current_user: str
    target_user: str

# --- ENDPOINTS ---
@app.get("/posts")
def get_posts():
    return posts_db

@app.post("/create-post")
def create_post(post: Post):
    new_post = {"id": len(posts_db) + 1, "author": post.author, "content": post.content, "likes": 0}
    posts_db.insert(0, new_post) 
    return new_post

@app.get("/profile/{username}")
def get_profile(username: str):
    if username not in users_db:
        users_db[username] = {"followers": [], "following": []}
    
    user_posts = [p for p in posts_db if p["author"] == username]
    return {"stats": users_db[username], "posts": user_posts}

@app.get("/messages/{username}")
def get_messages(username: str):
    user_msgs = [m for m in messages_db if m["sender"] == username or m["receiver"] == username]
    return user_msgs

@app.post("/send-message")
def send_message(msg: Message):
    new_msg = {"id": len(messages_db) + 1, "sender": msg.sender, "receiver": msg.receiver, "text": msg.text}
    messages_db.append(new_msg)
    return new_msg

# --- NEW: DISCOVER & FOLLOW ENDPOINTS ---
@app.get("/users")
def get_all_users():
    # Returns a list of all users and their follower counts
    user_list = []
    for username, data in users_db.items():
        user_list.append({
            "username": username,
            "followers": len(data["followers"]),
            "following": len(data["following"])
        })
    return user_list

@app.post("/follow")
def follow_user(req: FollowReq):
    # Ensure both users exist in DB
    if req.current_user not in users_db: users_db[req.current_user] = {"followers": [], "following": []}
    if req.target_user not in users_db: users_db[req.target_user] = {"followers": [], "following": []}

    # Add to follow lists if not already following
    if req.target_user not in users_db[req.current_user]["following"]:
        users_db[req.current_user]["following"].append(req.target_user)
        users_db[req.target_user]["followers"].append(req.current_user)

    return {"status": "success"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8001)