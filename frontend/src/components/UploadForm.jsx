import React, { useState } from "react";
import axios from "axios";

export default function UploadForm({ setResult }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a file");
      return;
    }
    
    setLoading(true);
    setError("");
    
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post("http://127.0.0.1:8000/predict", formData, {
        timeout: 30000, // 30 second timeout
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      setResult(response.data);
    } catch (error) {
      console.error("Upload error:", error);
      if (error.code === 'ERR_NETWORK') {
        setError("Cannot connect to server. Make sure the backend is running on http://127.0.0.1:8000");
      } else if (error.response) {
        setError(`Server error: ${error.response.data.detail}`);
      } else {
        setError("An error occurred while processing the image");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input 
        type="file" 
        accept="image/*"
        onChange={e => {
          setFile(e.target.files[0]);
          setError("");
        }} 
      />
      <button type="submit" disabled={loading}>
        {loading ? "Processing..." : "Predict"}
      </button>
      {error && <div style={{color: "red", marginTop: "10px"}}>{error}</div>}
    </form>
  );
}