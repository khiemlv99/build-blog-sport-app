from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# In-memory storage for blog posts
blog_posts = []
next_id = 1

@app.route("/posts", methods=["GET"])
def get_posts():
    return jsonify(blog_posts)

@app.route("/posts", methods=["POST"])
def create_post():
    global next_id
    data = request.get_json()
    if not data or "title" not in data or "content" not in data:
        return jsonify({"error": "Title and content are required"}), 400

    new_post = {
        "id": next_id,
        "title": data["title"],
        "content": data["content"]
    }
    blog_posts.append(new_post)
    next_id += 1
    return jsonify(new_post), 201

@app.route("/posts/<int:post_id>", methods=["GET"])
def get_post(post_id):
    post = next((p for p in blog_posts if p["id"] == post_id), None)
    if post:
        return jsonify(post)
    return jsonify({"error": "Post not found"}), 404

@app.route("/posts/<int:post_id>", methods=["PUT"])
def update_post(post_id):
    post = next((p for p in blog_posts if p["id"] == post_id), None)
    if not post:
        return jsonify({"error": "Post not found"}), 404

    data = request.get_json()
    if not data:
        return jsonify({"error": "No update data provided"}), 400

    if "title" in data:
        post["title"] = data["title"]
    if "content" in data:
        post["content"] = data["content"]

    return jsonify(post)

@app.route("/posts/<int:post_id>", methods=["DELETE"])
def delete_post(post_id):
    global blog_posts
    initial_len = len(blog_posts)
    blog_posts = [p for p in blog_posts if p["id"] != post_id]
    if len(blog_posts) < initial_len:
        return jsonify({"message": "Post deleted successfully"})
    return jsonify({"error": "Post not found"}), 404

if __name__ == "__main__":
    app.run(debug=True)