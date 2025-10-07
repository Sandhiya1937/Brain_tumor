import React, { useState } from "react";
import UploadForm from "./components/UploadForm";
import ResultDisplay from "./components/ResultDisplay";

function App() {
  const [result, setResult] = useState(null);

  return (
    <div>
      <h1>Brain Tumor Detection</h1>
      <UploadForm setResult={setResult} />
      <ResultDisplay result={result} />
    </div>
  );
}

export default App;
