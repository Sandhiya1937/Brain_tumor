# from fastapi import FastAPI, UploadFile, File, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# from utils import classification_model, segmentation_model, preprocess_classification, preprocess_segmentation
# from PIL import Image
# import numpy as np
# import io
# import cv2
# from skimage.measure import label, regionprops

# app = FastAPI()

# # Allow CORS for frontend
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # ===================== TUMOR SIZE CALCULATION =====================
# def calculate_tumor_size(mask, pixel_spacing=(0.5, 0.5), slice_thickness=5.0):
#     try:
#         labeled_mask = label(mask)
#         props = regionprops(labeled_mask)

#         if not props:
#             return 0, 0, 0  # no tumor detected

#         # Take largest connected component (main tumor)
#         tumor = max(props, key=lambda x: x.area)

#         # Area in mm² → cm²
#         area_mm2 = tumor.area * (pixel_spacing[0] * pixel_spacing[1])
#         area_cm2 = area_mm2 / 100.0

#         # Approximate volume in mm³ → cm³
#         volume_mm3 = area_mm2 * slice_thickness
#         volume_cm3 = volume_mm3 / 1000.0

#         # Max diameter in mm → cm
#         diameter_mm = max(tumor.bbox[2] - tumor.bbox[0], tumor.bbox[3] - tumor.bbox[1]) * pixel_spacing[0]
#         diameter_cm = diameter_mm / 10.0

#         return area_cm2, volume_cm3, diameter_cm
#     except Exception as e:
#         print(f"Error in calculate_tumor_size: {e}")
#         return 0, 0, 0

# @app.post("/predict")
# async def predict(file: UploadFile = File(...)):
#     try:
#         if not file:
#             raise HTTPException(status_code=400, detail="No file uploaded")
        
#         contents = await file.read()
#         if not contents:
#             raise HTTPException(status_code=400, detail="Empty file")
            
#         # Read image and convert to OpenCV format (BGR) like in Colab
#         image = Image.open(io.BytesIO(contents)).convert("RGB")
#         image_cv = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
#         original_size = image_cv.shape[:2]
        
#         # Convert original image to bytes for response
#         original_image_pil = Image.fromarray(cv2.cvtColor(image_cv, cv2.COLOR_BGR2RGB))
#         original_buf = io.BytesIO()
#         original_image_pil.save(original_buf, format="PNG")
#         original_image_bytes = original_buf.getvalue().hex()
        
#         # Check if models are loaded
#         if not classification_model or not segmentation_model:
#             raise HTTPException(status_code=500, detail="Models not loaded properly")
        
#         # ===================== CLASSIFICATION =====================
#         # Use the same preprocessing as Colab
#         class_input = preprocess_classification(image)
#         class_pred = classification_model.predict(class_input)
#         class_idx = np.argmax(class_pred, axis=1)[0]
#         class_confidence = np.max(class_pred, axis=1)[0]

#         # CORRECT CLASS ORDER based on your probabilities output
#         CLASS_NAMES = ["Glioma", "Meningioma", "Pituitary", "No Tumor"]
#         class_result = CLASS_NAMES[class_idx]

#         print(f"Classification result: {class_result}")
#         print(f"Confidence: {class_confidence:.4f}")
#         print(f"Predicted index: {class_idx}")
        
#         # Initialize response
#         response = {
#             "classification": class_result,
#             "confidence": float(class_confidence),
#             "has_tumor": False,
#             "tumor_verified": False,
#             "tumor_metrics": None,
#             "original_image": original_image_bytes,
#             "segmentation_mask": None,
#             "contour_overlay": None
#         }
        
#         # ===================== IF NO TUMOR (Classifier says so) =====================
#         if class_result == "No Tumor":
#             response["has_tumor"] = False
#             response["tumor_verified"] = False
#             print("No tumor detected. Size calculation & grading skipped.")
            
#         # ===================== IF TUMOR DETECTED =====================
#         else:
#             # Predict segmentation mask for verification - use OpenCV image like in Colab
#             seg_input = preprocess_segmentation(image)
#             seg_pred = segmentation_model.predict(seg_input)
#             mask = seg_pred[0]  # (128,128,1)
            
#             print(f"Segmentation mask shape: {mask.shape}")
#             print(f"Segmentation mask range: {mask.min()} to {mask.max()}")
            
#             # Apply threshold exactly like in Colab
#             mask_binary = (mask > 0.5).astype(np.uint8)
#             mask_resized = cv2.resize(mask_binary, (original_size[1], original_size[0]))

#             print(f"Tumor pixels in mask: {np.sum(mask_resized)}")
            
#             # ===================== EXTRA CHECK: Any tumor in mask? =====================
#             if np.sum(mask_resized) == 0:
#                 # No tumor pixels in mask → classification was wrong
#                 response["has_tumor"] = False
#                 response["tumor_verified"] = False
#                 response["classification"] = "No Tumor"  # Override classification
#                 print("No tumor detected in segmentation mask. Skipping size & grading.")
                
#             else:
#                 # ===================== TUMOR CONFIRMED =====================
#                 response["has_tumor"] = True
#                 response["tumor_verified"] = True
                
#                 # Calculate tumor metrics
#                 area, volume, diameter = calculate_tumor_size(
#                     mask_resized,
#                     pixel_spacing=(0.5, 0.5),
#                     slice_thickness=5.0
#                 )
                
#                 # Rule-based grading
#                 if volume > 7 or diameter > 3.5:
#                     grade_label = "High Grade"
#                 else:
#                     grade_label = "Low Grade"
                
#                 response["tumor_metrics"] = {
#                     "area_cm2": round(area, 2),
#                     "volume_cm3": round(volume, 2),
#                     "diameter_cm": round(diameter, 2),
#                     "grade": grade_label
#                 }
                
#                 print(f"Tumor Area: {area:.2f} cm²")
#                 print(f"Tumor Volume: {volume:.2f} cm³")
#                 print(f"Max Diameter: {diameter:.2f} cm")
#                 print(f"Tumor Grade: {grade_label}")
                
#                 # Create contour overlay exactly like in Colab
#                 contours, _ = cv2.findContours(mask_resized, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
#                 contour_img = image_cv.copy()
#                 cv2.drawContours(contour_img, contours, -1, (0, 0, 255), 2)
                
#                 # Convert contour overlay to bytes
#                 contour_rgb = cv2.cvtColor(contour_img, cv2.COLOR_BGR2RGB)
#                 contour_image = Image.fromarray(contour_rgb)
#                 contour_buf = io.BytesIO()
#                 contour_image.save(contour_buf, format="PNG")
#                 response["contour_overlay"] = contour_buf.getvalue().hex()
                
#                 # Convert segmentation mask to bytes
#                 seg_image = Image.fromarray(mask_resized * 255)
#                 mask_buf = io.BytesIO()
#                 seg_image.save(mask_buf, format="PNG")
#                 response["segmentation_mask"] = mask_buf.getvalue().hex()
        
#         return response
        
#     except Exception as e:
#         print(f"Error in predict endpoint: {e}")
#         raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

# # Health check endpoint
# @app.get("/")
# async def health_check():
#     return {"status": "Server is running", "models_loaded": bool(classification_model and segmentation_model)}


from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from utils import classification_model, segmentation_model, preprocess_classification, preprocess_segmentation
from PIL import Image
import numpy as np
import io
import cv2
from skimage.measure import label, regionprops

app = FastAPI()

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===================== BRAIN MRI VALIDATION =====================
def is_brain_mri(image):
    """
    Check if the uploaded image appears to be a brain MRI
    Based on intensity analysis similar to your Colab segmentation code
    """
    try:
        if len(image.shape) == 3:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        else:
            gray = image
        mean_intensity = np.mean(gray)
        # Adjustable thresholds - same as your Colab code
        return 30 < mean_intensity < 180
    except Exception as e:
        print(f"Error in brain MRI validation: {e}")
        return False

# ===================== TUMOR SIZE CALCULATION =====================
def calculate_tumor_size(mask, pixel_spacing=(0.5, 0.5), slice_thickness=5.0):
    try:
        labeled_mask = label(mask)
        props = regionprops(labeled_mask)

        if not props:
            return 0, 0, 0  # no tumor detected

        # Take largest connected component (main tumor)
        tumor = max(props, key=lambda x: x.area)

        # Area in mm² → cm²
        area_mm2 = tumor.area * (pixel_spacing[0] * pixel_spacing[1])
        area_cm2 = area_mm2 / 100.0

        # Approximate volume in mm³ → cm³
        volume_mm3 = area_mm2 * slice_thickness
        volume_cm3 = volume_mm3 / 1000.0

        # Max diameter in mm → cm
        diameter_mm = max(tumor.bbox[2] - tumor.bbox[0], tumor.bbox[3] - tumor.bbox[1]) * pixel_spacing[0]
        diameter_cm = diameter_mm / 10.0

        return area_cm2, volume_cm3, diameter_cm
    except Exception as e:
        print(f"Error in calculate_tumor_size: {e}")
        return 0, 0, 0

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    try:
        if not file:
            raise HTTPException(status_code=400, detail="No file uploaded")
        
        contents = await file.read()
        if not contents:
            raise HTTPException(status_code=400, detail="Empty file")
            
        # Read image and convert to OpenCV format (BGR) like in Colab
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        image_cv = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
        original_size = image_cv.shape[:2]
        
        # ===================== BRAIN MRI VALIDATION =====================
        if not is_brain_mri(image_cv):
            # Convert original image to bytes for response
            original_image_pil = Image.fromarray(cv2.cvtColor(image_cv, cv2.COLOR_BGR2RGB))
            original_buf = io.BytesIO()
            original_image_pil.save(original_buf, format="PNG")
            original_image_bytes = original_buf.getvalue().hex()
            
            return {
                "classification": "Inappropriate Image",
                "confidence": 0.0,
                "has_tumor": False,
                "tumor_verified": False,
                "is_brain_mri": False,  # New field to indicate inappropriate image
                "tumor_metrics": None,
                "original_image": original_image_bytes,
                "segmentation_mask": None,
                "contour_overlay": None,
                "message": "Warning: This image does not appear to be a brain MRI scan. Please upload a valid brain MRI image."
            }
        
        # Convert original image to bytes for response
        original_image_pil = Image.fromarray(cv2.cvtColor(image_cv, cv2.COLOR_BGR2RGB))
        original_buf = io.BytesIO()
        original_image_pil.save(original_buf, format="PNG")
        original_image_bytes = original_buf.getvalue().hex()
        
        # Check if models are loaded
        if not classification_model or not segmentation_model:
            raise HTTPException(status_code=500, detail="Models not loaded properly")
        
        # ===================== CLASSIFICATION =====================
        # Use the same preprocessing as Colab
        class_input = preprocess_classification(image)
        class_pred = classification_model.predict(class_input)
        class_idx = np.argmax(class_pred, axis=1)[0]
        class_confidence = np.max(class_pred, axis=1)[0]

        # CORRECT CLASS ORDER based on your probabilities output
        CLASS_NAMES = ["Glioma", "Meningioma", "Pituitary", "No Tumor"]
        class_result = CLASS_NAMES[class_idx]

        print(f"Classification result: {class_result}")
        print(f"Confidence: {class_confidence:.4f}")
        print(f"Predicted index: {class_idx}")
        
        # Initialize response
        response = {
            "classification": class_result,
            "confidence": float(class_confidence),
            "has_tumor": False,
            "tumor_verified": False,
            "is_brain_mri": True,  # New field to indicate valid brain MRI
            "tumor_metrics": None,
            "original_image": original_image_bytes,
            "segmentation_mask": None,
            "contour_overlay": None,
            "message": None
        }
        
        # ===================== IF NO TUMOR (Classifier says so) =====================
        if class_result == "No Tumor":
            response["has_tumor"] = False
            response["tumor_verified"] = False
            print("No tumor detected. Size calculation & grading skipped.")
            
        # ===================== IF TUMOR DETECTED =====================
        else:
            # Predict segmentation mask for verification - use OpenCV image like in Colab
            seg_input = preprocess_segmentation(image)
            seg_pred = segmentation_model.predict(seg_input)
            mask = seg_pred[0]  # (128,128,1)
            
            print(f"Segmentation mask shape: {mask.shape}")
            print(f"Segmentation mask range: {mask.min()} to {mask.max()}")
            
            # Apply threshold exactly like in Colab
            mask_binary = (mask > 0.5).astype(np.uint8)
            mask_resized = cv2.resize(mask_binary, (original_size[1], original_size[0]))

            print(f"Tumor pixels in mask: {np.sum(mask_resized)}")
            
            # ===================== EXTRA CHECK: Any tumor in mask? =====================
            if np.sum(mask_resized) == 0:
                # No tumor pixels in mask → classification was wrong
                response["has_tumor"] = False
                response["tumor_verified"] = False
                response["classification"] = "No Tumor"  # Override classification
                print("No tumor detected in segmentation mask. Skipping size & grading.")
                
            else:
                # ===================== TUMOR CONFIRMED =====================
                response["has_tumor"] = True
                response["tumor_verified"] = True
                
                # Calculate tumor metrics
                area, volume, diameter = calculate_tumor_size(
                    mask_resized,
                    pixel_spacing=(0.5, 0.5),
                    slice_thickness=5.0
                )
                
                # Rule-based grading
                if volume > 7 or diameter > 3.5:
                    grade_label = "High Grade"
                else:
                    grade_label = "Low Grade"
                
                response["tumor_metrics"] = {
                    "area_cm2": round(area, 2),
                    "volume_cm3": round(volume, 2),
                    "diameter_cm": round(diameter, 2),
                    "grade": grade_label
                }
                
                print(f"Tumor Area: {area:.2f} cm²")
                print(f"Tumor Volume: {volume:.2f} cm³")
                print(f"Max Diameter: {diameter:.2f} cm")
                print(f"Tumor Grade: {grade_label}")
                
                # Create contour overlay exactly like in Colab
                contours, _ = cv2.findContours(mask_resized, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
                contour_img = image_cv.copy()
                cv2.drawContours(contour_img, contours, -1, (0, 0, 255), 2)
                
                # Convert contour overlay to bytes
                contour_rgb = cv2.cvtColor(contour_img, cv2.COLOR_BGR2RGB)
                contour_image = Image.fromarray(contour_rgb)
                contour_buf = io.BytesIO()
                contour_image.save(contour_buf, format="PNG")
                response["contour_overlay"] = contour_buf.getvalue().hex()
                
                # Convert segmentation mask to bytes
                seg_image = Image.fromarray(mask_resized * 255)
                mask_buf = io.BytesIO()
                seg_image.save(mask_buf, format="PNG")
                response["segmentation_mask"] = mask_buf.getvalue().hex()
        
        return response
        
    except Exception as e:
        print(f"Error in predict endpoint: {e}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

# Health check endpoint
@app.get("/")
async def health_check():
    return {"status": "Server is running", "models_loaded": bool(classification_model and segmentation_model)}