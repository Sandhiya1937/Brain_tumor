import React, { useState } from "react";
import UploadForm from "./components/UploadForm";
import ResultDisplay from "./components/ResultDisplay";
import "./App.css";

function App() {
  const [currentPage, setCurrentPage] = useState("upload");
  const [result, setResult] = useState(null);

  const handlePredict = (resultData) => {
    setResult(resultData);
    setCurrentPage("result");
  };

  const handlePredictAnother = () => {
    setResult(null);
    setCurrentPage("upload");
  };

  return (
    <div className="app">
      <div className="app-container">
        <header className="app-header">
          <h1>{currentPage === "upload" ? "Brain Tumor Detection" : "Analysis Results"}</h1>
        </header>

        <main className="app-main" >
          {currentPage === "upload" && (
            <UploadForm onPredict={handlePredict} />
          )}
          
          {currentPage === "result" && (
            <ResultDisplay 
              result={result} 
              onPredictAnother={handlePredictAnother}
            />
          )}
        </main>

        
      </div>
    </div>
  );
}

export default App;