import React from "react";

export default function ResultDisplay({ result }) {
  if (!result) return null;
  
  const maskBytes = result.segmentation_mask ? 
    new Uint8Array(result.segmentation_mask.match(/.{2}/g).map(byte => parseInt(byte, 16))) : null;
  
  const contourBytes = result.contour_overlay ? 
    new Uint8Array(result.contour_overlay.match(/.{2}/g).map(byte => parseInt(byte, 16))) : null;
  
  const maskURL = maskBytes ? URL.createObjectURL(new Blob([maskBytes], { type: "image/png" })) : null;
  const contourURL = contourBytes ? URL.createObjectURL(new Blob([contourBytes], { type: "image/png" })) : null;

  return (
    <div style={{ padding: "20px", border: "1px solid #ccc", marginTop: "20px" }}>
      <h2>Brain Tumor Analysis Results</h2>
      
      <div style={{ marginBottom: "20px" }}>
        <h3>Classification: {result.classification}</h3>
        <p><strong>Confidence:</strong> {(result.confidence * 100).toFixed(2)}%</p>
        <p><strong>Status:</strong> {result.has_tumor ? "Tumor Detected" : "No Tumor Found"}</p>
        {result.message && <p><strong>Message:</strong> {result.message}</p>}
      </div>

      {/* Show all probabilities */}
      {result.all_probabilities && (
        <div style={{ marginBottom: "20px" }}>
          <h4>All Probabilities:</h4>
          <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
            {Object.entries(result.all_probabilities).map(([className, prob]) => (
              <div key={className} style={{ 
                padding: "8px 12px", 
                border: "1px solid #ddd", 
                borderRadius: "5px",
                backgroundColor: className === result.classification ? "#e6f7ff" : "#f9f9f9"
              }}>
                <div style={{ fontWeight: "bold" }}>{className}</div>
                <div>{(prob * 100).toFixed(2)}%</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.has_tumor && result.tumor_verified && result.tumor_metrics && (
        <div style={{ marginBottom: "20px" }}>
          <h3>Tumor Metrics</h3>
          <p><strong>Area:</strong> {result.tumor_metrics.area_cm2} cm²</p>
          <p><strong>Volume:</strong> {result.tumor_metrics.volume_cm3} cm³</p>
          <p><strong>Diameter:</strong> {result.tumor_metrics.diameter_cm} cm</p>
          <p><strong>Grade:</strong> {result.tumor_metrics.grade}</p>
        </div>
      )}

      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        {maskURL && (
          <div>
            <h4>Segmentation Mask</h4>
            <img src={maskURL} alt="Segmentation Mask" style={{ maxWidth: "300px", border: "1px solid #ddd" }} />
          </div>
        )}
        
        {contourURL && (
          <div>
            <h4>Contour Overlay</h4>
            <img src={contourURL} alt="Tumor Contour" style={{ maxWidth: "300px", border: "1px solid #ddd" }} />
          </div>
        )}
      </div>

      {result.has_tumor && !result.tumor_verified && (
        <div style={{ marginTop: "20px", color: "orange" }}>
          <p>Note: Tumor was classified but no significant tumor region was detected in the segmentation mask.</p>
        </div>
      )}
    </div>
  );
}