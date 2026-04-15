import React, { useState, useEffect } from 'react';
import './App.css'; // Assuming you'll create an App.css for styling

function App() {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState({ title: '', content: '' });
  const [editingPost, setEditingPost] = useState(null);
  const [editFormData, setEditFormData] = useState({ title: '', content: '' });

  // Fetch all posts on component mount
  useEffect(() => {
    fetch('http://127.0.0.1:5000/posts')
      .then(response => response.json())
      .then(data => setPosts(data))
      .catch(error => console.error('Error fetching posts:', error));
  }, []);

  // Handle input changes for creating a new post
  const handleInputChange = (e) => {
    setNewPost({ ...newPost, [e.target.name]: e.target.value });
  };

  // Handle form submission for creating a new post
  const handleCreatePost = (e) => {
    e.preventDefault();
    fetch('http://127.0.0.1:5000/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newPost),
    })
      .then(response => response.json())
      .then(data => {
        setPosts([...posts, data]);
        setNewPost({ title: '', content: '' });
      })
      .catch(error => console.error('Error creating post:', error));
  };

  // Handle editing a post
  const handleEditClick = (post) => {
    setEditingPost(post.id);
    setEditFormData({ title: post.title, content: post.content });
  };

  // Handle input changes for editing a post
  const handleEditFormChange = (e) => {
    setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
  };

  // Handle saving the edited post
  const handleSaveClick = (postId) => {
    fetch(`http://127.0.0.1:5000/posts/${postId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(editFormData),
    })
      .then(response => response.json())
      .then(updatedPost => {
        const updatedPosts = posts.map(post =>
          post.id === postId ? updatedPost : post
        );
        setPosts(updatedPosts);
        setEditingPost(null);
      })
      .catch(error => console.error('Error updating post:', error));
  };

  // Handle cancelling the edit
  const handleCancelClick = () => {
    setEditingPost(null);
  };

  // Handle deleting a post
  const handleDeleteClick = (postId) => {
    fetch(`http://127.0.0.1:5000/posts/${postId}`, {
      method: 'DELETE',
    })
      .then(() => {
        setPosts(posts.filter(post => post.id !== postId));
      })
      .catch(error => console.error('Error deleting post:', error));
  };

  return (
    <div className="App">
      <h1>Sports Blog</h1>

      {/* Form to create new posts */}
      <h2>Create New Post</h2>
      <form onSubmit={handleCreatePost}>
        <input
          type="text"
          name="title"
          placeholder="Title"
          value={newPost.title}
          onChange={handleInputChange}
          required
        />
        <textarea
          name="content"
          placeholder="Content"
          value={newPost.content}
          onChange={handleInputChange}
          required
        ></textarea>
        <button type="submit">Add Post</button>
      </form>

      {/* Display existing posts */}
      <h2>Blog Posts</h2>
      {posts.map(post => (
        <div key={post.id} className="post">
          {editingPost === post.id ? (
            // Edit form for the post
            <form onSubmit={(e) => { e.preventDefault(); handleSaveClick(post.id); }}>
              <input
                type="text"
                name="title"
                value={editFormData.title}
                onChange={handleEditFormChange}
                required
              />
              <textarea
                name="content"
                value={editFormData.content}
                onChange={handleEditFormChange}
                required
              ></textarea>
              <button type="submit">Save</button>
              <button type="button" onClick={handleCancelClick}>Cancel</button>
            </form>
          ) : (
            // Display post details
            <>
              <h3>{post.title}</h3>
              <p>{post.content}</p>
              <button onClick={() => handleEditClick(post)}>Edit</button>
              <button onClick={() => handleDeleteClick(post.id)}>Delete</button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default App;