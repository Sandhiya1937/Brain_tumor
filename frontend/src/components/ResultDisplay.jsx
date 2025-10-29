// import React from "react";
// import "./ResultDisplay.css";

// export default function ResultDisplay({ result, onPredictAnother }) {
//   if (!result) return null;

//   // Convert all image bytes to URLs
//   const originalBytes = result.original_image ? 
//     new Uint8Array(result.original_image.match(/.{2}/g).map(byte => parseInt(byte, 16))) : null;
  
//   const maskBytes = result.segmentation_mask ? 
//     new Uint8Array(result.segmentation_mask.match(/.{2}/g).map(byte => parseInt(byte, 16))) : null;
  
//   const contourBytes = result.contour_overlay ? 
//     new Uint8Array(result.contour_overlay.match(/.{2}/g).map(byte => parseInt(byte, 16))) : null;
  
//   const originalURL = originalBytes ? URL.createObjectURL(new Blob([originalBytes], { type: "image/png" })) : null;
//   const maskURL = maskBytes ? URL.createObjectURL(new Blob([maskBytes], { type: "image/png" })) : null;
//   const contourURL = contourBytes ? URL.createObjectURL(new Blob([contourBytes], { type: "image/png" })) : null;

//   const hasTumor = result.has_tumor;
//   const tumorVerified = result.tumor_verified;

//   return (
//     <div className="result-container">
//       <div className="result-content">
//         {/* Images Section - Unified Layout */}
//         <div className={`images-section ${hasTumor ? 'tumor-detected' : 'no-tumor'}`}>
          
//           {/* Original Image - Always shown */}
//           {originalURL && (
//             <div className="original-image-container">
//               <h3>Original Brain MRI Scan</h3>
//               <img 
//                 src={originalURL} 
//                 alt="Original Brain Scan" 
//                 className="original-image"
//               />
//             </div>
//           )}

//           {/* Processed Images - Only for tumor cases */}
//           {(hasTumor && (maskURL || contourURL)) && (
//             <div className="processed-images-grid">
//               {/* Contour Overlay */}
//               {contourURL && (
//                 <div className="processed-image-card">
//                   <h3>Contour Overlay</h3>
//                   <img src={contourURL} alt="Tumor Contour" className="processed-image" />
//                 </div>
//               )}

//               {/* Segmentation Mask */}
//               {maskURL && (
//                 <div className="processed-image-card">
//                   <h3>Segmentation Mask</h3>
//                   <img src={maskURL} alt="Segmentation Mask" className="processed-image" />
//                 </div>
//               )}
//             </div>
//           )}
//         </div>

//         {/* Results Section */}
//         <div className="results-section">
//           {/* No Tumor Case */}
//           {!hasTumor && (
//             <div className="result-card no-tumor">
            
//               <h3>No Tumor Detected</h3>
//               <div className="result-info">
//                 <div className="info-item-centered">
//                   <span className="label">Result:</span>
//                   <span className="value">{result.classification}</span>
//                 </div>
//                 <div className="info-item-centered">
//                   <span className="label">Confidence:</span>
//                   <span className="value">{(result.confidence * 100).toFixed(2)}%</span>
//                 </div>
//               </div>
//               <button onClick={onPredictAnother} className="predict-another-btn">
//                 Analyze Another Scan
//               </button>
//             </div>
//           )}

//           {/* Tumor Detected Case */}
//           {hasTumor && tumorVerified && (
//             <div className="result-card tumor-detected">
              
//               <h3>Tumor Detected</h3>
//               <div className="result-info">
//                 <div className="info-item-centered">
//                   <span className="label">Type:</span>
//                   <span className="value tumor-type">{result.classification}</span>
//                 </div>
//                 <div className="info-item-centered">
//                   <span className="label">Confidence:</span>
//                   <span className="value confidence-high">{(result.confidence * 100).toFixed(2)}%</span>
//                 </div>
//               </div>

//               {result.tumor_metrics && (
//                 <div className="metrics">
//                   <h4>Tumor Metrics</h4>
//                   <div className="metrics-grid">
//                     <div className="metric">
//                       <div className="metric-value">{result.tumor_metrics.area_cm2}</div>
//                       <div className="metric-label">Area (cm²)</div>
//                     </div>
//                     <div className="metric">
//                       <div className="metric-value">{result.tumor_metrics.volume_cm3}</div>
//                       <div className="metric-label">Volume (cm³)</div>
//                     </div>
//                     <div className="metric">
//                       <div className="metric-value">{result.tumor_metrics.diameter_cm}</div>
//                       <div className="metric-label">Diameter (cm)</div>
//                     </div>
//                     <div className="metric">
//                       <div className={`metric-value grade ${result.tumor_metrics.grade.toLowerCase().replace(' ', '-')}`}>
//                         {result.tumor_metrics.grade}
//                       </div>
//                       <div className="metric-label">Grade</div>
//                     </div>
//                   </div>
//                 </div>
//               )}
//               <button onClick={onPredictAnother} className="predict-another-btn">
//                 Analyze Another Scan
//               </button>
//             </div>
//           )}

//           {/* Inconclusive Case */}
//           {hasTumor && !tumorVerified && (
//             <div className="result-card inconclusive">
//               <div className="status-icon">⚠️</div>
//               <h3>Inconclusive Analysis</h3>
//               <div className="result-info">
//                 <div className="info-item-centered">
//                   <span className="label">Initial Finding:</span>
//                   <span className="value">{result.classification}</span>
//                 </div>
//                 <div className="info-item-centered">
//                   <span className="label">Confidence:</span>
//                   <span className="value">{(result.confidence * 100).toFixed(2)}%</span>
//                 </div>
//               </div>
//               <p className="note">Further verification by medical professional recommended</p>
//               <button onClick={onPredictAnother} className="predict-another-btn">
//                 Analyze Another Scan
//               </button>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

import React from "react";
import "./ResultDisplay.css";

export default function ResultDisplay({ result, onPredictAnother }) {
  if (!result) return null;

  // Check if image is inappropriate (not a brain MRI)
  const isInappropriateImage = result.classification === "Inappropriate Image" || result.is_brain_mri === false;

  // Convert all image bytes to URLs
  const originalBytes = result.original_image ? 
    new Uint8Array(result.original_image.match(/.{2}/g).map(byte => parseInt(byte, 16))) : null;
  
  const maskBytes = result.segmentation_mask ? 
    new Uint8Array(result.segmentation_mask.match(/.{2}/g).map(byte => parseInt(byte, 16))) : null;
  
  const contourBytes = result.contour_overlay ? 
    new Uint8Array(result.contour_overlay.match(/.{2}/g).map(byte => parseInt(byte, 16))) : null;
  
  const originalURL = originalBytes ? URL.createObjectURL(new Blob([originalBytes], { type: "image/png" })) : null;
  const maskURL = maskBytes ? URL.createObjectURL(new Blob([maskBytes], { type: "image/png" })) : null;
  const contourURL = contourBytes ? URL.createObjectURL(new Blob([contourBytes], { type: "image/png" })) : null;

  const hasTumor = result.has_tumor;
  const tumorVerified = result.tumor_verified;

  return (
    <div className="result-container">
      <div className="result-content">
        {/* Images Section - Unified Layout */}
        <div className={`images-section ${hasTumor ? 'tumor-detected' : 'no-tumor'}`}>
          
          {/* Original Image - Always shown */}
          {originalURL && (
            <div className="original-image-container">
              <h3>Uploaded Image</h3>
              <img 
                src={originalURL} 
                alt="Uploaded Image" 
                className="original-image"
              />
            </div>
          )}

          {/* Processed Images - Only for valid tumor cases */}
          {(hasTumor && tumorVerified && (maskURL || contourURL)) && (
            <div className="processed-images-grid">
              {/* Contour Overlay */}
              {contourURL && (
                <div className="processed-image-card">
                  <h3>Contour Overlay</h3>
                  <img src={contourURL} alt="Tumor Contour" className="processed-image" />
                </div>
              )}

              {/* Segmentation Mask */}
              {maskURL && (
                <div className="processed-image-card">
                  <h3>Segmentation Mask</h3>
                  <img src={maskURL} alt="Segmentation Mask" className="processed-image" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="results-section">
          {/* Inappropriate Image Case */}
          {isInappropriateImage && (
            <div className="result-card inappropriate">
              <div className="status-icon"></div>
              <h3>Inappropriate Image</h3>
              <div className="result-info">
                <div className="info-item-centered">
                  <span className="label">Analysis:</span>
                  <span className="value inappropriate-text">Not a Brain MRI</span>
                </div>
              </div>
              {result.message && (
                <p className="warning-message">{result.message}</p>
              )}
              <button onClick={onPredictAnother} className="predict-another-btn">
                Upload Another Image
              </button>
            </div>
          )}

          {/* No Tumor Case */}
          {!isInappropriateImage && !hasTumor && (
            <div className="result-card no-tumor">
              <div className="status-icon"></div>
              <h3>No Tumor Detected</h3>
              <div className="result-info">
                <div className="info-item-centered">
                  <span className="label">Result:</span>
                  <span className="value">{result.classification}</span>
                </div>
                <div className="info-item-centered">
                  <span className="label">Confidence:</span>
                  <span className="value">{(result.confidence * 100).toFixed(2)}%</span>
                </div>
              </div>
              <button onClick={onPredictAnother} className="predict-another-btn">
                Analyze Another Scan
              </button>
            </div>
          )}

          {/* Tumor Detected Case */}
          {!isInappropriateImage && hasTumor && tumorVerified && (
            <div className="result-card tumor-detected">
              <div className="status-icon"></div>
              <h3>Tumor Detected</h3>
              <div className="result-info">
                <div className="info-item-centered">
                  <span className="label">Type:</span>
                  <span className="value tumor-type">{result.classification}</span>
                </div>
                <div className="info-item-centered">
                  <span className="label">Confidence:</span>
                  <span className="value confidence-high">{(result.confidence * 100).toFixed(2)}%</span>
                </div>
              </div>

              {result.tumor_metrics && (
                <div className="metrics">
                  <h4>Tumor Metrics</h4>
                  <div className="metrics-grid">
                    <div className="metric">
                      <div className="metric-value">{result.tumor_metrics.area_cm2}</div>
                      <div className="metric-label">Area (cm²)</div>
                    </div>
                    <div className="metric">
                      <div className="metric-value">{result.tumor_metrics.volume_cm3}</div>
                      <div className="metric-label">Volume (cm³)</div>
                    </div>
                    <div className="metric">
                      <div className="metric-value">{result.tumor_metrics.diameter_cm}</div>
                      <div className="metric-label">Diameter (cm)</div>
                    </div>
                    <div className="metric">
                      <div className={`metric-value grade ${result.tumor_metrics.grade.toLowerCase().replace(' ', '-')}`}>
                        {result.tumor_metrics.grade}
                      </div>
                      <div className="metric-label">Grade</div>
                    </div>
                  </div>
                </div>
              )}
              <button onClick={onPredictAnother} className="predict-another-btn">
                Analyze Another Scan
              </button>
            </div>
          )}

          {/* Inconclusive Case */}
          {!isInappropriateImage && hasTumor && !tumorVerified && (
            <div className="result-card inconclusive">
              <div className="status-icon"></div>
              <h3>Inconclusive Analysis</h3>
              <div className="result-info">
                <div className="info-item-centered">
                  <span className="label">Initial Finding:</span>
                  <span className="value">{result.classification}</span>
                </div>
                <div className="info-item-centered">
                  <span className="label">Confidence:</span>
                  <span className="value">{(result.confidence * 100).toFixed(2)}%</span>
                </div>
              </div>
              <p className="note">Further verification by medical professional recommended</p>
              <button onClick={onPredictAnother} className="predict-another-btn">
                Analyze Another Scan
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}