import tensorflow as tf
import numpy as np
from PIL import Image
import cv2
from tensorflow.keras import backend as K

# ===================== CUSTOM LOSS FUNCTIONS =====================
def dice_coef(y_true, y_pred, smooth=1):
    y_true_f = K.flatten(K.cast(y_true, 'float32'))
    y_pred_f = K.flatten(K.cast(y_pred, 'float32'))
    intersection = K.sum(y_true_f * y_pred_f)
    return (2. * intersection + smooth) / (K.sum(y_true_f) + K.sum(y_pred_f) + smooth)

def dice_loss(y_true, y_pred, smooth=1e-6):
    return 1.0 - dice_coef(y_true, y_pred, smooth)

def binary_focal_loss(y_true, y_pred, gamma=2.0, alpha=0.25):
    y_true = K.cast(y_true, 'float32')
    y_pred = K.cast(y_pred, 'float32')
    y_pred = K.clip(y_pred, K.epsilon(), 1.0 - K.epsilon())
    pos_loss = -alpha * K.pow(1.0 - y_pred, gamma) * y_true * K.log(y_pred)
    neg_loss = -(1.0 - alpha) * K.pow(y_pred, gamma) * (1.0 - y_true) * K.log(1.0 - y_pred)
    return K.mean(pos_loss + neg_loss)

def weighted_dice_focal_loss(w_dice=0.5, gamma=2.0, focal_alpha=0.25):
    def loss(y_true, y_pred):
        dl = dice_loss(y_true, y_pred)
        fl = binary_focal_loss(y_true, y_pred, gamma=gamma, alpha=focal_alpha)
        return w_dice * dl + (1.0 - w_dice) * fl
    return loss

custom_objects = {
    'dice_coef': dice_coef,
    'dice_loss': dice_loss,
    'binary_focal_loss': binary_focal_loss,
    'weighted_dice_focal_loss': weighted_dice_focal_loss
}

# Load models EXACTLY like in Colab
try:
    # Load classification model first - SIMPLE LOAD like Colab
    classification_model = tf.keras.models.load_model("models/classification_model.h5")
    classification_model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])
    print("Classification model loaded successfully")
except Exception as e:
    print(f"Error loading classification model: {e}")
    classification_model = None

try:
    # Load segmentation model with custom objects
    segmentation_model = tf.keras.models.load_model(
        "models/segmentation_model.h5", 
        custom_objects=custom_objects,
        compile=False
    )
    # Recompile exactly like in Colab
    segmentation_model.compile(
        optimizer=tf.keras.optimizers.Adam(1e-4),
        loss=weighted_dice_focal_loss(w_dice=0.5, gamma=2.0, focal_alpha=0.25),
        metrics=[dice_coef, 'accuracy']
    )
    print("Segmentation model loaded successfully")
except Exception as e:
    print(f"Error loading segmentation model: {e}")
    segmentation_model = None

# Preprocessing functions - match Colab exactly
def preprocess_classification(image: Image.Image):
    # Convert to numpy array first, then resize like in Colab
    img_array = np.array(image)
    if len(img_array.shape) == 2:  # Grayscale
        img_array = cv2.cvtColor(img_array, cv2.COLOR_GRAY2RGB)
    elif img_array.shape[2] == 4:  # RGBA
        img_array = cv2.cvtColor(img_array, cv2.COLOR_RGBA2RGB)
    
    img_resized = cv2.resize(img_array, (128, 128))
    img_array = img_resized / 255.0
    img_array = np.expand_dims(img_array, axis=0)
    return img_array

def preprocess_segmentation(image: Image.Image):
    # Convert to numpy array first, then resize like in Colab
    img_array = np.array(image)
    if len(img_array.shape) == 2:  # Grayscale
        img_array = cv2.cvtColor(img_array, cv2.COLOR_GRAY2RGB)
    elif img_array.shape[2] == 4:  # RGBA
        img_array = cv2.cvtColor(img_array, cv2.COLOR_RGBA2RGB)
    
    img_resized = cv2.resize(img_array, (128, 128))
    img_array = img_resized / 255.0
    img_array = np.expand_dims(img_array, axis=0)
    return img_array