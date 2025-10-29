import React, { useState } from "react";
import axios from "axios";
import "./UploadForm.css";

export default function UploadForm({ onPredict }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError("");
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a brain scan image");
      return;
    }
    
    setLoading(true);
    setError("");
    
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post("http://127.0.0.1:8000/predict", formData, {
        timeout: 30000,
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      onPredict(response.data);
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
    <div className="upload-form-container">
      <div className="upload-card">
        <div className="upload-header">
          <h2>Upload Brain MRI Scan</h2>
          <p>Select an image for tumor analysis</p>
        </div>

        <form onSubmit={handleSubmit} className="upload-form">
          <div className="file-input-container">
            <input 
              type="file" 
              id="file-input"
              accept="image/*"
              onChange={handleFileChange}
              className="file-input"
            />
            <label htmlFor="file-input" className="file-input-label">
              {preview ? (
                <div className="image-preview-inside">
                  <img src={preview} alt="Preview" className="preview-image-inside" />
                  <div className="file-info">
                    <span>{file.name}</span>
                    <div className="click-hint">Click to change image</div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="upload-icon">📁</div>
                  <span>Choose Image File</span>
                  <div className="file-hint">Click to select brain MRI scan</div>
                </>
              )}
            </label>
          </div>

          {file && (
            <button 
              type="submit" 
              disabled={loading}
              className={`predict-button ${loading ? 'loading' : ''}`}
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Analyzing...
                </>
              ) : (
                "Analyze Image"
              )}
            </button>
          )}

          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}