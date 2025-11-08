#!/usr/bin/env python3
"""
Hybrid Quantum-Classical CNN Prediction Script

This script automatically:
1. Detects available trained models
2. Identifies model architectures from the training configuration
3. Loads the validation dataset dynamically
4. Generates predictions with actual vs predicted comparisons
5. Creates comprehensive evaluation reports

Usage:
    python predict.py                    # Use all available models
    python predict.py --model vqc8       # Use specific model pattern
    python predict.py --save-predictions # Save detailed predictions to CSV
"""

import os
import sys
import json
import argparse
from pathlib import Path
from typing import Dict, List, Tuple, Optional, Any
import warnings
warnings.filterwarnings('ignore')

import numpy as np
import pandas as pd
from PIL import Image
import matplotlib.pyplot as plt
import seaborn as sns

import torch
import torch.nn as nn
import torchvision.transforms as transforms
from torch.utils.data import Dataset, DataLoader
from torchvision.models import efficientnet_b0, EfficientNet_B0_Weights

from sklearn.metrics import (
    accuracy_score, f1_score, precision_score, recall_score, 
    confusion_matrix, classification_report
)

# Try to import quantum components
try:
    import pennylane as qml
    from pennylane import numpy as pnp
    QUANTUM_AVAILABLE = True
except ImportError:
    print("⚠️  PennyLane not available. Quantum models will be skipped.")
    QUANTUM_AVAILABLE = False


class FolderDataset(Dataset):
    """Flexible dataset loader that can handle any folder structure"""
    
    def __init__(self, root_folder: Path, transform=None, class_to_idx: Dict = None):
        self.root_folder = root_folder
        self.transform = transform
        self.samples = []
        
        if class_to_idx is not None:
            self.class_to_idx = class_to_idx
        else:
            # Auto-detect classes from folder structure
            self.class_to_idx = self._build_class_index()
        
        self._load_samples()
        
    def _build_class_index(self) -> Dict[str, int]:
        """Build class index from folder structure"""
        class_folders = [d for d in self.root_folder.iterdir() if d.is_dir()]
        class_folders.sort()  # Ensure consistent ordering
        return {folder.name: idx for idx, folder in enumerate(class_folders)}
    
    def _load_samples(self):
        """Load all image samples with their labels"""
        valid_extensions = {'.jpg', '.jpeg', '.png', '.bmp', '.tiff'}
        
        for class_name, class_idx in self.class_to_idx.items():
            class_folder = self.root_folder / class_name
            if class_folder.exists():
                for img_path in class_folder.iterdir():
                    if img_path.suffix.lower() in valid_extensions:
                        self.samples.append((str(img_path), class_idx, class_name))
        
        print(f"📁 Loaded {len(self.samples)} samples from {len(self.class_to_idx)} classes")
    
    def __len__(self):
        return len(self.samples)
    
    def __getitem__(self, idx):
        img_path, label, class_name = self.samples[idx]
        
        try:
            image = Image.open(img_path).convert('RGB')
            if self.transform:
                image = self.transform(image)
            return image, label, img_path, class_name
        except Exception as e:
            print(f"Error loading image {img_path}: {e}")
            # Return a black image as fallback
            if self.transform:
                fallback = self.transform(Image.new('RGB', (224, 224), color='black'))
            else:
                fallback = Image.new('RGB', (224, 224), color='black')
            return fallback, label, img_path, class_name


class TestImageDataset(Dataset):
    """Dataset for loose test images with labels extracted from filenames"""
    
    def __init__(self, test_folder: Path, transform=None, class_to_idx: Dict = None):
        self.test_folder = test_folder
        self.transform = transform
        self.class_to_idx = class_to_idx
        self.samples = []
        self._load_test_images()
    
    def _extract_disease_from_filename(self, filename: str) -> str:
        """Extract disease name from filename naturally"""
        # Remove extension and number suffix
        name = filename.replace('.JPG', '').replace('.jpg', '').replace('.png', '')
        
        # Common patterns in test filenames
        if 'AppleCedarRust' in name:
            return 'Apple___Cedar_apple_rust'
        elif 'AppleScab' in name:
            return 'Apple___Apple_scab'
        elif 'CornCommonRust' in name:
            return 'Corn_(maize)___Common_rust_'
        elif 'PotatoEarlyBlight' in name:
            return 'Potato___Early_blight'
        elif 'PotatoHealthy' in name:
            return 'Potato___healthy'
        elif 'TomatoEarlyBlight' in name:
            return 'Tomato___Early_blight'
        elif 'TomatoHealthy' in name:
            return 'Tomato___healthy'
        elif 'TomatoYellowCurlVirus' in name:
            return 'Tomato___Tomato_Yellow_Leaf_Curl_Virus'
        else:
            # Fallback: try to parse plant_disease format
            parts = name.split('_')
            if len(parts) >= 2:
                return f"{parts[0]}___{parts[1]}"
            return 'Unknown'
    
    def _load_test_images(self):
        """Load test images and infer labels from filenames"""
        valid_extensions = {'.jpg', '.jpeg', '.png', '.bmp', '.tiff'}
        
        for img_path in self.test_folder.iterdir():
            if img_path.suffix.lower() in valid_extensions:
                filename = img_path.name
                
                # Extract disease class from filename
                disease_class = self._extract_disease_from_filename(filename)
                
                # Map to class index if available
                if self.class_to_idx and disease_class in self.class_to_idx:
                    class_idx = self.class_to_idx[disease_class]
                else:
                    class_idx = -1  # Unknown class
                
                self.samples.append((str(img_path), class_idx, disease_class, filename))
        
        print(f"🧪 Loaded {len(self.samples)} test images")
        
        # Show detected classes
        detected_classes = set([sample[2] for sample in self.samples])
        print(f"📋 Detected disease classes: {list(detected_classes)}")
        
        # Show mapping status
        if self.class_to_idx:
            mapped = sum(1 for s in self.samples if s[1] >= 0)
            print(f"✅ Mapped to known classes: {mapped}/{len(self.samples)}")
    
    def __len__(self):
        return len(self.samples)
    
    def __getitem__(self, idx):
        img_path, label, class_name, filename = self.samples[idx]
        
        try:
            image = Image.open(img_path).convert('RGB')
            if self.transform:
                image = self.transform(image)
            return image, label, img_path, class_name, filename
        except Exception as e:
            print(f"Error loading test image {img_path}: {e}")
            # Return a black image as fallback
            if self.transform:
                fallback = self.transform(Image.new('RGB', (224, 224), color='black'))
            else:
                fallback = Image.new('RGB', (224, 224), color='black')
            return fallback, label, img_path, class_name, filename


class ClassicalEncoder(nn.Module):
    """Classical encoder from the training script"""
    
    def __init__(self, in_dim=1280, hidden=[1024, 512, 256], out_dim=32, quantum_dim=8):
        super().__init__()
        layers = []
        prev = in_dim
        for h in hidden:
            layers.extend([
                nn.Linear(prev, h),
                nn.ReLU(),
                nn.LayerNorm(h),
                nn.Dropout(0.2)
            ])
            prev = h
        
        layers.append(nn.Linear(prev, out_dim))
        layers.append(nn.LayerNorm(out_dim))
        layers.append(nn.ReLU())
        
        self.encoder = nn.Sequential(*layers)
        
        # PCA-like compression layer for quantum input
        self.quantum_compressor = nn.Sequential(
            nn.Linear(out_dim, quantum_dim),
            nn.LayerNorm(quantum_dim),
            nn.Tanh()
        )
    
    def forward(self, x, for_quantum=False):
        features = self.encoder(x)
        if for_quantum:
            return self.quantum_compressor(features)
        return features


class SimpleClassifier(nn.Module):
    """Simple classifier from the training script"""
    
    def __init__(self, in_dim, num_classes):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_dim, 128),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(128, num_classes)
        )

    def forward(self, x):
        return self.net(x)


def build_vqc(n_qubits=8, n_layers=1, reupload_blocks=2):
    """Build VQC if quantum components are available"""
    if not QUANTUM_AVAILABLE:
        return None
    
    try:
        dev = qml.device('default.qubit', wires=n_qubits)
        
        @qml.qnode(dev, interface='torch', diff_method='backprop')
        def circuit(inputs, weights):
            for block in range(reupload_blocks):
                vect = (inputs + 1.0) * (torch.pi / 2.0)
                
                if block % 3 == 0:
                    qml.templates.AngleEmbedding(vect, wires=range(n_qubits), rotation='Y')
                elif block % 3 == 1:
                    qml.templates.AngleEmbedding(vect, wires=range(n_qubits), rotation='X')
                else:
                    qml.templates.AngleEmbedding(vect, wires=range(n_qubits), rotation='Z')
                
                if n_layers > 0:
                    layer_weights = weights[block % len(weights)] if len(weights.shape) > 3 else weights
                    qml.templates.StronglyEntanglingLayers(layer_weights, wires=range(n_qubits))
            
            return [qml.expval(qml.PauliZ(i)) for i in range(n_qubits)]
        
        weight_shapes = {"weights": (max(1, reupload_blocks), n_layers, n_qubits, 3)}
        return qml.qnn.TorchLayer(circuit, weight_shapes)
    
    except Exception as e:
        print(f"Failed to build VQC: {e}")
        return None


class BaselineCNN(nn.Module):
    """Baseline CNN model"""
    
    def __init__(self, n_classes):
        super().__init__()
        weights = EfficientNet_B0_Weights.IMAGENET1K_V1
        model = efficientnet_b0(weights=weights)
        model.classifier = nn.Sequential(
            nn.Dropout(0.3),
            nn.Linear(1280, n_classes)
        )
        self.model = model

    def forward(self, x):
        return self.model(x)


class CNNplusFC(nn.Module):
    """CNN + Classical encoder + classifier"""
    
    def __init__(self, n_classes, encoder_hidden=[1024, 512, 256], bottleneck_dim=32):
        super().__init__()
        weights = EfficientNet_B0_Weights.IMAGENET1K_V1
        base = efficientnet_b0(weights=weights)
        base.classifier = nn.Identity()
        self.backbone = base
        self.encoder = ClassicalEncoder(in_dim=1280, hidden=encoder_hidden, out_dim=bottleneck_dim, quantum_dim=8)
        self.classifier = SimpleClassifier(bottleneck_dim, n_classes)

    def forward(self, x):
        f = self.backbone(x)
        z = self.encoder(f, for_quantum=False)
        return self.classifier(z)


class CNNplusVQC(nn.Module):
    """CNN + Quantum encoder + classifier"""
    
    def __init__(self, n_classes, qlayer, encoder_hidden=[1024, 512, 256], 
                 bottleneck_dim=32, quantum_dim=8, ensemble=False):
        super().__init__()
        weights = EfficientNet_B0_Weights.IMAGENET1K_V1
        base = efficientnet_b0(weights=weights)
        base.classifier = nn.Identity()
        self.backbone = base
        self.encoder = ClassicalEncoder(in_dim=1280, hidden=encoder_hidden, 
                                      out_dim=bottleneck_dim, quantum_dim=quantum_dim)
        self.qlayer = qlayer
        self.ensemble = ensemble
        
        if ensemble:
            self.quantum_classifier = SimpleClassifier(quantum_dim, n_classes)
            self.classical_classifier = SimpleClassifier(bottleneck_dim, n_classes)
            self.fusion = nn.Linear(n_classes * 2, n_classes)
        else:
            self.classifier = SimpleClassifier(quantum_dim, n_classes)

    def forward(self, x):
        f = self.backbone(x)
        classical_features = self.encoder(f, for_quantum=False)
        quantum_features = self.encoder(f, for_quantum=True)
        
        if self.qlayer is not None:
            q_out = self.qlayer(quantum_features)
        else:
            # Fallback to classical features if quantum layer is not available
            q_out = quantum_features
        
        if self.ensemble:
            q_logits = self.quantum_classifier(q_out)
            c_logits = self.classical_classifier(classical_features)
            fused = torch.cat([q_logits, c_logits], dim=1)
            return self.fusion(fused)
        else:
            return self.classifier(q_out)


class ModelPredictor:
    """Main prediction class that handles model loading and evaluation"""
    
    def __init__(self, workspace_path: Path, device: str = 'auto'):
        self.workspace_path = Path(workspace_path)
        self.models_dir = self.workspace_path / 'models'
        self.valid_dir = self.workspace_path / 'valid'
        
        # Auto-detect device
        if device == 'auto':
            self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        else:
            self.device = torch.device(device)
        
        print(f"🔧 Using device: {self.device}")
        
        # Load configuration
        self.config = self._load_config()
        
        # Auto-detect dataset classes
        self.class_to_idx, self.idx_to_class = self._detect_classes()
        self.num_classes = len(self.class_to_idx)
        
        print(f"📊 Detected {self.num_classes} classes: {list(self.class_to_idx.keys())[:5]}...")
        
        # Setup data transforms
        self.transform = transforms.Compose([
            transforms.Resize((128, 128)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])
    
    def _load_config(self) -> Dict:
        """Load training configuration"""
        config_path = self.workspace_path / 'config.json'
        if config_path.exists():
            with open(config_path, 'r') as f:
                return json.load(f)
        else:
            print("⚠️  No config.json found. Using default settings.")
            return {
                'quantum_settings': {
                    'qubits': 8,
                    'layers': 1,
                    'reupload_blocks': 2,
                    'quantum_input_dim': 8,
                    'bottleneck_dim': 32
                }
            }
    
    def _detect_classes(self) -> Tuple[Dict[str, int], Dict[int, str]]:
        """Auto-detect classes from validation directory"""
        if not self.valid_dir.exists():
            raise ValueError(f"Validation directory not found: {self.valid_dir}")
        
        class_folders = [d for d in self.valid_dir.iterdir() if d.is_dir()]
        class_folders.sort()  # Ensure consistent ordering
        
        class_to_idx = {folder.name: idx for idx, folder in enumerate(class_folders)}
        idx_to_class = {idx: name for name, idx in class_to_idx.items()}
        
        return class_to_idx, idx_to_class
    
    def _detect_available_models(self) -> List[Dict[str, Any]]:
        """Detect all available trained models"""
        if not self.models_dir.exists():
            raise ValueError(f"Models directory not found: {self.models_dir}")
        
        model_files = list(self.models_dir.glob('*.pth'))
        models = []
        
        for model_file in model_files:
            model_info = self._parse_model_filename(model_file.name)
            if model_info:
                model_info['path'] = model_file
                models.append(model_info)
        
        return models
    
    def _parse_model_filename(self, filename: str) -> Optional[Dict[str, Any]]:
        """Parse model filename to extract architecture and training phase"""
        # Expected format: cnn_vqc{qubits}_s{seed}_f{fraction}_{stage}.pth
        parts = filename.replace('.pth', '').split('_')
        
        try:
            if 'baseline' in filename:
                return {
                    'type': 'baseline',
                    'name': 'Baseline CNN',
                    'qubits': 0,
                    'phase': 'baseline',
                    'architecture': 'EfficientNet-B0'
                }
            elif 'cnn_fc' in filename:
                return {
                    'type': 'cnn_fc', 
                    'name': 'CNN + Classical FC',
                    'qubits': 0,
                    'phase': 'classical',
                    'architecture': 'EfficientNet-B0 + Classical Encoder'
                }
            elif 'cnn_vqc' in filename:
                # Extract qubit count
                qubits = 8  # default
                for part in parts:
                    if part.startswith('vqc') and len(part) > 3:
                        try:
                            qubits = int(part[3:])
                        except ValueError:
                            pass
                
                # Determine training phase from filename
                if 'stage1' in filename:
                    phase = 'stage1'
                    phase_name = 'Classical Pretraining'
                    architecture_desc = f'EfficientNet-B0 + Classical Encoder ({qubits}-qubit ready)'
                elif 'stage2a' in filename:
                    phase = 'stage2a'
                    phase_name = 'Quantum Adaptation'
                    architecture_desc = f'EfficientNet-B0 + {qubits}-qubit VQC (adaptation)'
                elif 'final' in filename:
                    phase = 'final'
                    phase_name = 'Joint Training'
                    architecture_desc = f'EfficientNet-B0 + {qubits}-qubit VQC (final)'
                else:
                    phase = 'unknown'
                    phase_name = 'Unknown Phase'
                    architecture_desc = f'EfficientNet-B0 + {qubits}-qubit VQC'
                
                return {
                    'type': 'cnn_vqc',
                    'name': f'CNN + VQC-{qubits} ({phase_name})',
                    'qubits': qubits,
                    'phase': phase,
                    'architecture': architecture_desc
                }
            
            return None
            
        except Exception as e:
            print(f"⚠️  Failed to parse model filename {filename}: {e}")
            return None
    
    def _build_model(self, model_info: Dict[str, Any]) -> nn.Module:
        """Build model architecture based on model info and training phase"""
        model_type = model_info['type']
        qubits = model_info.get('qubits', 8)
        phase = model_info.get('phase', 'final')
        
        # Get settings from config
        quantum_settings = self.config.get('quantum_settings', {})
        bottleneck_dim = quantum_settings.get('bottleneck_dim', 32)
        quantum_input_dim = quantum_settings.get('quantum_input_dim', 8)
        n_layers = quantum_settings.get('layers', 1)
        reupload_blocks = quantum_settings.get('reupload_blocks', 2)
        
        if model_type == 'baseline':
            return BaselineCNN(self.num_classes)
        
        elif model_type == 'cnn_fc':
            return CNNplusFC(self.num_classes, bottleneck_dim=bottleneck_dim)
        
        elif model_type == 'cnn_vqc':
            # Handle different training phases
            if phase == 'stage1':
                # Stage 1: Classical pretraining only - use CNN+FC architecture
                # The quantum layer exists but wasn't trained yet
                return CNNplusFC(self.num_classes, bottleneck_dim=bottleneck_dim)
            
            else:
                # Stage 2a (quantum adaptation) and final (joint training)
                # Build quantum layer if available
                qlayer = None
                if QUANTUM_AVAILABLE and qubits > 0:
                    # For 4-qubit models, use 1 reupload block (original training setting)
                    model_reupload_blocks = 1 if qubits == 4 else reupload_blocks
                    qlayer = build_vqc(n_qubits=qubits, n_layers=n_layers, reupload_blocks=model_reupload_blocks)
                    if qlayer is None:
                        print(f"⚠️  Failed to build {qubits}-qubit VQC, using classical fallback")
                else:
                    print(f"⚠️  Quantum not available for {qubits}-qubit model, using classical fallback")
                
                return CNNplusVQC(
                    self.num_classes, 
                    qlayer, 
                    bottleneck_dim=bottleneck_dim, 
                    quantum_dim=quantum_input_dim if qubits == 8 else qubits
                )
        
        else:
            raise ValueError(f"Unknown model type: {model_type}")
    
    def load_model(self, model_info: Dict[str, Any]) -> nn.Module:
        """Load a trained model with special handling for different training phases"""
        print(f"🔄 Loading {model_info['name']}...")
        
        # Build model architecture based on phase
        model = self._build_model(model_info)
        model = model.to(self.device)
        
        # Load trained weights with special handling for stage1 models
        try:
            state_dict = torch.load(model_info['path'], map_location=self.device)
            
            # For stage1 models that were saved as VQC but need to load into FC architecture
            if (model_info.get('phase') == 'stage1' and 
                model_info.get('type') == 'cnn_vqc' and 
                isinstance(model, CNNplusFC)):
                
                # Filter out quantum layer weights from stage1 checkpoint
                filtered_state_dict = {}
                for key, value in state_dict.items():
                    if not key.startswith('qlayer'):
                        # Map VQC keys to FC architecture
                        new_key = key
                        filtered_state_dict[new_key] = value
                
                # Try to load with filtered weights
                try:
                    model.load_state_dict(filtered_state_dict, strict=False)
                    print(f"✅ Successfully loaded {model_info['name']} (stage1 classical weights)")
                except Exception as e:
                    print(f"⚠️  Partial load for {model_info['name']}: {e}")
                    # Try loading with non-strict mode
                    missing_keys, unexpected_keys = model.load_state_dict(filtered_state_dict, strict=False)
                    if missing_keys:
                        print(f"   Missing keys: {missing_keys[:3]}...")
                    if unexpected_keys:
                        print(f"   Unexpected keys: {unexpected_keys[:3]}...")
            else:
                # Normal loading for stage2a, final, and other models
                model.load_state_dict(state_dict)
                print(f"✅ Successfully loaded {model_info['name']}")
            
            model.eval()
            return model
            
        except Exception as e:
            print(f"❌ Failed to load {model_info['name']}: {e}")
            return None
    
    def predict_dataset(self, model: nn.Module, dataset_path: Path = None, batch_size: int = 32) -> Dict[str, Any]:
        """Make predictions on a dataset and include model metadata"""
        if dataset_path is None:
            dataset_path = self.valid_dir
        
        # Create dataset and dataloader
        dataset = FolderDataset(dataset_path, transform=self.transform, class_to_idx=self.class_to_idx)
        dataloader = DataLoader(dataset, batch_size=batch_size, shuffle=False, num_workers=0)
        
        predictions = []
        actuals = []
        image_paths = []
        class_names = []
        
        model.eval()
        with torch.no_grad():
            for batch_idx, (images, labels, paths, names) in enumerate(dataloader):
                images = images.to(self.device)
                
                # Get predictions
                outputs = model(images)
                _, predicted = torch.max(outputs, 1)
                
                # Store results
                predictions.extend(predicted.cpu().numpy())
                actuals.extend(labels.numpy())
                image_paths.extend(paths)
                class_names.extend(names)
        
        # Calculate metrics
        accuracy = accuracy_score(actuals, predictions)
        f1 = f1_score(actuals, predictions, average='weighted')
        precision = precision_score(actuals, predictions, average='weighted', zero_division=0)
        recall = recall_score(actuals, predictions, average='weighted', zero_division=0)
        
        return {
            'predictions': predictions,
            'actuals': actuals,
            'image_paths': image_paths,
            'class_names': class_names,
            'accuracy': accuracy,
            'f1_score': f1,
            'precision': precision,
            'recall': recall,
            'num_samples': len(predictions)
        }

    def predict_test_images(self, model: nn.Module, test_folder: Path = None, batch_size: int = 32) -> Dict[str, Any]:
        """Make predictions on test images with filenames extracted from file names"""
        if test_folder is None:
            test_folder = self.workspace_path / 'test'
        
        if not test_folder.exists():
            raise ValueError(f"Test folder not found: {test_folder}")
        
        # Create test dataset
        test_dataset = TestImageDataset(test_folder, transform=self.transform, class_to_idx=self.class_to_idx)
        
        if len(test_dataset) == 0:
            raise ValueError(f"No test images found in {test_folder}")
        
        # Create dataloader with special handling for test images
        def test_collate_fn(batch):
            images, labels, paths, class_names, filenames = zip(*batch)
            images = torch.stack(images)
            return images, labels, paths, class_names, filenames
        
        dataloader = DataLoader(test_dataset, batch_size=batch_size, shuffle=False, 
                               num_workers=0, collate_fn=test_collate_fn)
        
        predictions = []
        actuals = []
        image_paths = []
        class_names = []
        filenames = []
        predicted_class_names = []
        
        model.eval()
        with torch.no_grad():
            for batch_data in dataloader:
                images, labels, paths, names, files = batch_data
                images = images.to(self.device)
                
                # Get predictions
                outputs = model(images)
                _, predicted = torch.max(outputs, 1)
                
                # Store results
                predictions.extend(predicted.cpu().numpy())
                actuals.extend(labels)
                image_paths.extend(paths)
                class_names.extend(names)
                filenames.extend(files)
                
                # Get predicted class names
                for pred_idx in predicted.cpu().numpy():
                    pred_class_name = self.idx_to_class.get(pred_idx, f'Unknown_Class_{pred_idx}')
                    predicted_class_names.append(pred_class_name)
        
        # Calculate metrics only for images with known ground truth
        valid_indices = [i for i, actual in enumerate(actuals) if actual >= 0]
        
        if valid_indices:
            valid_actuals = [actuals[i] for i in valid_indices]
            valid_predictions = [predictions[i] for i in valid_indices]
            
            accuracy = accuracy_score(valid_actuals, valid_predictions)
            f1 = f1_score(valid_actuals, valid_predictions, average='weighted')
            precision = precision_score(valid_actuals, valid_predictions, average='weighted', zero_division=0)
            recall = recall_score(valid_actuals, valid_predictions, average='weighted', zero_division=0)
        else:
            accuracy = f1 = precision = recall = 0.0
            print("⚠️  No ground truth available for test images")
        
        return {
            'predictions': predictions,
            'actuals': actuals,
            'image_paths': image_paths,
            'class_names': class_names,
            'filenames': filenames,
            'predicted_class_names': predicted_class_names,
            'accuracy': accuracy,
            'f1_score': f1,
            'precision': precision,
            'recall': recall,
            'num_samples': len(predictions),
            'num_valid_samples': len(valid_indices) if valid_indices else 0
        }
    
    def create_evaluation_report(self, results: Dict[str, Dict[str, Any]], output_dir: Path = None):
        """Create comprehensive evaluation report organized by training phases"""
        if output_dir is None:
            output_dir = self.workspace_path / 'predictions'
        
        output_dir.mkdir(exist_ok=True)
        
        # 1. Summary metrics table organized by phases
        summary_data = []
        for model_name, result in results.items():
            summary_data.append({
                'Model': model_name,
                'Architecture': result.get('architecture', 'Unknown'),
                'Phase': result.get('phase', 'Unknown'),
                'Accuracy': f"{result['accuracy']:.4f}",
                'F1 Score': f"{result['f1_score']:.4f}",
                'Precision': f"{result['precision']:.4f}",
                'Recall': f"{result['recall']:.4f}",
                'Samples': result['num_samples']
            })
        
        summary_df = pd.DataFrame(summary_data)
        
        # Sort by phase and qubits for better organization
        phase_order = {'baseline': 0, 'classical': 1, 'stage1': 2, 'stage2a': 3, 'final': 4}
        summary_df['phase_sort'] = summary_df['Phase'].map(lambda x: phase_order.get(x, 99))
        summary_df = summary_df.sort_values(['phase_sort', 'Model']).drop('phase_sort', axis=1)
        
        summary_df.to_csv(output_dir / 'model_comparison_by_phase.csv', index=False)
        
        # 2. Phase-specific analysis
        self._create_phase_analysis(summary_df, output_dir)
        
        # 3. Detailed predictions for each model
        for model_name, result in results.items():
            predictions_df = pd.DataFrame({
                'image_path': result['image_paths'],
                'actual_class': [self.idx_to_class[idx] for idx in result['actuals']],
                'predicted_class': [self.idx_to_class[idx] for idx in result['predictions']],
                'actual_idx': result['actuals'],
                'predicted_idx': result['predictions'],
                'correct': [a == p for a, p in zip(result['actuals'], result['predictions'])],
                'model_phase': result.get('phase', 'unknown')
            })
            
            filename = model_name.lower().replace(' ', '_').replace('+', '_').replace('-', '_').replace('(', '').replace(')', '')
            predictions_df.to_csv(output_dir / f'{filename}_predictions.csv', index=False)
        
        # 4. Training phase progression visualization
        self._create_phase_progression_plot(summary_df, output_dir)
        
        # 5. Confusion matrices by phase
        self._create_phase_confusion_matrices(results, output_dir)
        
        print(f"📊 Evaluation report saved to: {output_dir}")
        print(f"📋 Summary by phase: {output_dir / 'model_comparison_by_phase.csv'}")
        print(f"📈 Phase analysis: {output_dir / 'phase_analysis.txt'}")
        print(f"📊 Phase progression: {output_dir / 'training_phase_progression.png'}")
    
    def _create_phase_analysis(self, summary_df: pd.DataFrame, output_dir: Path):
        """Create detailed analysis of training phases"""
        analysis_file = output_dir / 'phase_analysis.txt'
        
        with open(analysis_file, 'w') as f:
            f.write("HYBRID QUANTUM-CLASSICAL CNN TRAINING PHASE ANALYSIS\n")
            f.write("=" * 60 + "\n\n")
            
            # Group by model architecture (4-qubit vs 8-qubit)
            for qubits in [4, 8]:
                qubit_models = summary_df[summary_df['Model'].str.contains(f'VQC-{qubits}')]
                if len(qubit_models) == 0:
                    continue
                    
                f.write(f"{qubits}-QUBIT MODEL PROGRESSION\n")
                f.write("-" * 30 + "\n")
                
                phases = ['stage1', 'stage2a', 'final']
                for phase in phases:
                    phase_model = qubit_models[qubit_models['Phase'] == phase]
                    if len(phase_model) > 0:
                        model_row = phase_model.iloc[0]
                        phase_name = {
                            'stage1': 'Classical Pretraining',
                            'stage2a': 'Quantum Adaptation', 
                            'final': 'Joint Training'
                        }[phase]
                        
                        f.write(f"{phase_name:20}: Acc {model_row['Accuracy']:>6} | ")
                        f.write(f"F1 {model_row['F1 Score']:>6} | ")
                        f.write(f"Architecture: {model_row['Architecture']}\n")
                
                # Calculate improvement
                stage1_acc = float(qubit_models[qubit_models['Phase'] == 'stage1']['Accuracy'].iloc[0]) if 'stage1' in qubit_models['Phase'].values else 0
                final_acc = float(qubit_models[qubit_models['Phase'] == 'final']['Accuracy'].iloc[0]) if 'final' in qubit_models['Phase'].values else 0
                
                if stage1_acc > 0 and final_acc > 0:
                    improvement = final_acc - stage1_acc
                    f.write(f"Overall Improvement: {improvement:+.4f} ({(improvement/stage1_acc)*100:+.1f}%)\n")
                
                f.write("\n")
            
            # Best performing models by phase
            f.write("BEST MODELS BY TRAINING PHASE\n")
            f.write("-" * 30 + "\n")
            
            for phase in ['stage1', 'stage2a', 'final']:
                phase_models = summary_df[summary_df['Phase'] == phase]
                if len(phase_models) > 0:
                    best_model = phase_models.loc[phase_models['Accuracy'].astype(float).idxmax()]
                    phase_name = {
                        'stage1': 'Classical Pretraining',
                        'stage2a': 'Quantum Adaptation',
                        'final': 'Joint Training'
                    }[phase]
                    
                    f.write(f"{phase_name:20}: {best_model['Model']:<30} (Acc: {best_model['Accuracy']})\n")
        
        print(f"� Phase analysis written to: {analysis_file}")
    
    def _create_phase_progression_plot(self, summary_df: pd.DataFrame, output_dir: Path):
        """Create visualization showing progression through training phases"""
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(15, 6))
        fig.suptitle('Training Phase Progression Analysis', fontsize=16, fontweight='bold')
        
        # Plot 1: Accuracy progression for each qubit configuration
        phases = ['stage1', 'stage2a', 'final']
        phase_labels = ['Classical\nPretraining', 'Quantum\nAdaptation', 'Joint\nTraining']
        
        for qubits in [4, 8]:
            accuracies = []
            for phase in phases:
                phase_models = summary_df[
                    (summary_df['Model'].str.contains(f'VQC-{qubits}')) & 
                    (summary_df['Phase'] == phase)
                ]
                if len(phase_models) > 0:
                    acc = float(phase_models['Accuracy'].iloc[0])
                    accuracies.append(acc)
                else:
                    accuracies.append(None)
            
            # Filter out None values for plotting
            valid_phases = [(i, acc) for i, acc in enumerate(accuracies) if acc is not None]
            if valid_phases:
                x_vals, y_vals = zip(*valid_phases)
                ax1.plot(x_vals, y_vals, 'o-', linewidth=3, markersize=8, 
                        label=f'{qubits}-qubit VQC', alpha=0.8)
        
        ax1.set_xticks(range(len(phase_labels)))
        ax1.set_xticklabels(phase_labels)
        ax1.set_ylabel('Test Accuracy')
        ax1.set_title('Accuracy Progression Through Training Phases')
        ax1.legend()
        ax1.grid(True, alpha=0.3)
        ax1.set_ylim(0, 1.05)
        
        # Plot 2: Comparison of final performance
        final_models = summary_df[summary_df['Phase'] == 'final']
        if len(final_models) > 0:
            models = final_models['Model'].values
            accuracies = [float(acc) for acc in final_models['Accuracy'].values]
            
            bars = ax2.bar(range(len(models)), accuracies, alpha=0.7)
            ax2.set_xticks(range(len(models)))
            ax2.set_xticklabels([m.split('(')[0].strip() for m in models], rotation=45, ha='right')
            ax2.set_ylabel('Test Accuracy')
            ax2.set_title('Final Model Performance Comparison')
            ax2.grid(True, alpha=0.3)
            ax2.set_ylim(0, 1.05)
            
            # Add value labels on bars
            for bar, acc in zip(bars, accuracies):
                ax2.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.01,
                        f'{acc:.3f}', ha='center', va='bottom', fontweight='bold')
        
        plt.tight_layout()
        plt.savefig(output_dir / 'training_phase_progression.png', dpi=300, bbox_inches='tight')
        plt.close()
    
    def _create_phase_confusion_matrices(self, results: Dict[str, Dict[str, Any]], output_dir: Path):
        """Create confusion matrices organized by training phase"""
        phases = ['stage1', 'stage2a', 'final']
        phase_results = {phase: [] for phase in phases}
        
        # Group results by phase
        for model_name, result in results.items():
            phase = result.get('phase', 'unknown')
            if phase in phases:
                phase_results[phase].append((model_name, result))
        
        # Create plots for each phase that has results
        for phase in phases:
            if not phase_results[phase]:
                continue
                
            n_models = len(phase_results[phase])
            fig, axes = plt.subplots(1, min(n_models, 3), figsize=(5*min(n_models, 3), 4))
            if n_models == 1:
                axes = [axes]
            
            phase_name = {
                'stage1': 'Classical Pretraining',
                'stage2a': 'Quantum Adaptation',
                'final': 'Joint Training'
            }[phase]
            
            fig.suptitle(f'Confusion Matrices - {phase_name}', fontsize=14, fontweight='bold')
            
            for idx, (model_name, result) in enumerate(phase_results[phase][:3]):
                ax = axes[idx] if n_models > 1 else axes[0]
                
                cm = confusion_matrix(result['actuals'], result['predictions'])
                
                # Use subset of classes for readability
                if self.num_classes > 10:
                    class_counts = np.bincount(result['actuals'])
                    top_classes = np.argsort(class_counts)[-10:]
                    cm_subset = cm[np.ix_(top_classes, top_classes)]
                    class_labels = [list(self.idx_to_class.values())[i][:8] for i in top_classes]
                else:
                    cm_subset = cm
                    class_labels = [name[:8] for name in self.idx_to_class.values()]
                
                sns.heatmap(cm_subset, annot=True, fmt='d', cmap='Blues', ax=ax,
                           xticklabels=class_labels, yticklabels=class_labels)
                
                model_short = model_name.split('(')[0].strip()
                ax.set_title(f'{model_short}\nAcc: {result["accuracy"]:.3f}')
                ax.set_xlabel('Predicted')
                ax.set_ylabel('Actual')
            
            plt.tight_layout()
            plt.savefig(output_dir / f'confusion_matrices_{phase}.png', dpi=300, bbox_inches='tight')
            plt.close()
    
    def _create_confusion_matrices(self, results: Dict[str, Dict[str, Any]], output_dir: Path):
        """Create confusion matrix visualizations"""
        n_models = len(results)
        fig, axes = plt.subplots(1, min(n_models, 3), figsize=(5*min(n_models, 3), 4))
        if n_models == 1:
            axes = [axes]
        elif n_models > 3:
            # Create separate plots for more than 3 models
            axes = axes[:3]
        
        model_items = list(results.items())[:3]  # Limit to first 3 models
        
        for idx, (model_name, result) in enumerate(model_items):
            ax = axes[idx] if n_models > 1 else axes[0]
            
            cm = confusion_matrix(result['actuals'], result['predictions'])
            
            # Use subset of classes for readability if too many classes
            if self.num_classes > 10:
                # Show top 10 most frequent classes
                class_counts = np.bincount(result['actuals'])
                top_classes = np.argsort(class_counts)[-10:]
                cm_subset = cm[np.ix_(top_classes, top_classes)]
                class_labels = [list(self.idx_to_class.values())[i][:8] for i in top_classes]
            else:
                cm_subset = cm
                class_labels = [name[:8] for name in self.idx_to_class.values()]
            
            sns.heatmap(cm_subset, annot=True, fmt='d', cmap='Blues', ax=ax,
                       xticklabels=class_labels, yticklabels=class_labels)
            ax.set_title(f'{model_name}\nAcc: {result["accuracy"]:.3f}')
            ax.set_xlabel('Predicted')
            ax.set_ylabel('Actual')
        
        plt.tight_layout()
        plt.savefig(output_dir / 'confusion_matrices.png', dpi=300, bbox_inches='tight')
        plt.close()
    
    def _create_performance_plot(self, summary_df: pd.DataFrame, output_dir: Path):
        """Create performance comparison plot"""
        metrics = ['Accuracy', 'F1 Score', 'Precision', 'Recall']
        
        # Convert string metrics to float
        for metric in metrics:
            summary_df[metric] = summary_df[metric].astype(float)
        
        fig, ax = plt.subplots(1, 1, figsize=(10, 6))
        
        x = np.arange(len(summary_df))
        width = 0.2
        
        for i, metric in enumerate(metrics):
            ax.bar(x + i*width, summary_df[metric], width, label=metric, alpha=0.8)
        
        ax.set_xlabel('Models')
        ax.set_ylabel('Score')
        ax.set_title('Model Performance Comparison')
        ax.set_xticks(x + width * 1.5)
        ax.set_xticklabels(summary_df['Model'], rotation=45, ha='right')
        ax.legend()
        ax.grid(True, alpha=0.3)
        ax.set_ylim(0, 1.05)
        
        plt.tight_layout()
        plt.savefig(output_dir / 'performance_comparison.png', dpi=300, bbox_inches='tight')
        plt.close()
    
    def run_evaluation(self, model_pattern: str = None, save_predictions: bool = True) -> Dict[str, Dict[str, Any]]:
        """Run evaluation on all available models organized by training phases"""
        print("🔍 Detecting available models...")
        
        available_models = self._detect_available_models()
        if not available_models:
            raise ValueError("No trained models found!")
        
        # Filter models by pattern if specified
        if model_pattern:
            available_models = [m for m in available_models if model_pattern.lower() in m['name'].lower()]
        
        if not available_models:
            raise ValueError(f"No models found matching pattern: {model_pattern}")
        
        # Group models by phase for organized output
        phase_groups = {}
        for model in available_models:
            phase = model.get('phase', 'unknown')
            if phase not in phase_groups:
                phase_groups[phase] = []
            phase_groups[phase].append(model)
        
        print(f"📋 Found {len(available_models)} models across {len(phase_groups)} training phases:")
        for phase, models in phase_groups.items():
            phase_name = {
                'stage1': 'Classical Pretraining',
                'stage2a': 'Quantum Adaptation', 
                'final': 'Joint Training',
                'baseline': 'Baseline',
                'classical': 'Classical'
            }.get(phase, phase.title())
            print(f"   {phase_name}: {len(models)} models")
            for model in models:
                print(f"     • {model['name']} ({model['architecture']})")
        
        results = {}
        
        for model_info in available_models:
            try:
                # Load model
                model = self.load_model(model_info)
                if model is None:
                    continue
                
                # Make predictions
                print(f"🔮 Making predictions with {model_info['name']}...")
                result = self.predict_dataset(model)
                
                # Add model metadata to results
                result['phase'] = model_info.get('phase', 'unknown')
                result['architecture'] = model_info.get('architecture', 'Unknown')
                result['qubits'] = model_info.get('qubits', 0)
                
                results[model_info['name']] = result
                
                print(f"   ✅ Accuracy: {result['accuracy']:.4f} | F1: {result['f1_score']:.4f} | Phase: {result['phase']}")
                
            except Exception as e:
                print(f"❌ Error evaluating {model_info['name']}: {e}")
                continue
        
        if not results:
            raise ValueError("No models were successfully evaluated!")
        
        # Print phase-wise summary
        print(f"\n📊 PERFORMANCE BY TRAINING PHASE:")
        print("=" * 50)
        
        for phase in ['stage1', 'stage2a', 'final']:
            phase_results = {k: v for k, v in results.items() if v.get('phase') == phase}
            if phase_results:
                phase_name = {
                    'stage1': 'Classical Pretraining',
                    'stage2a': 'Quantum Adaptation',
                    'final': 'Joint Training'
                }[phase]
                
                print(f"\n{phase_name}:")
                for model_name, result in phase_results.items():
                    qubits = result.get('qubits', 0)
                    qubit_str = f"{qubits}-qubit" if qubits > 0 else "classical"
                    print(f"  {qubit_str:10} | Acc: {result['accuracy']:.4f} | F1: {result['f1_score']:.4f}")
        
        # Create evaluation report
        if save_predictions:
            self.create_evaluation_report(results)
        
        return results


def main():
    parser = argparse.ArgumentParser(description='Hybrid Quantum-Classical CNN Prediction Script')
    parser.add_argument('--workspace', type=str, default='.', 
                       help='Path to workspace directory (default: current directory)')
    parser.add_argument('--model', type=str, default=None,
                       help='Model pattern to filter (e.g., "vqc8", "baseline")')
    parser.add_argument('--device', type=str, default='auto',
                       help='Device to use: auto, cpu, cuda (default: auto)')
    parser.add_argument('--save-predictions', action='store_true', default=True,
                       help='Save detailed predictions to CSV files')
    parser.add_argument('--batch-size', type=int, default=32,
                       help='Batch size for predictions (default: 32)')
    parser.add_argument('--test-images', action='store_true',
                       help='Predict on test images instead of validation set')
    
    args = parser.parse_args()
    
    try:
        # Initialize predictor
        workspace_path = Path(args.workspace).resolve()
        print(f"🚀 Hybrid Quantum-Classical CNN Prediction")
        print(f"📁 Workspace: {workspace_path}")
        
        predictor = ModelPredictor(workspace_path, device=args.device)
        
        if args.test_images:
            # Test images mode
            print(f"🧪 TEST IMAGES MODE")
            print("=" * 50)
            
            # Run evaluation on test images
            available_models = predictor._detect_available_models()
            if args.model:
                available_models = [m for m in available_models if args.model.lower() in m['name'].lower()]
            
            if not available_models:
                raise ValueError("No models found!")
            
            print(f"📋 Testing {len(available_models)} models on test images:")
            
            test_results = []
            
            for model_info in available_models:
                try:
                    # Load model
                    model = predictor.load_model(model_info)
                    if model is None:
                        continue
                    
                    # Make predictions on test images
                    print(f"🔮 Testing {model_info['name']} on test images...")
                    result = predictor.predict_test_images(model)
                    
                    # Prepare results for CSV
                    for i in range(len(result['filenames'])):
                        actual_class = result['class_names'][i] if result['actuals'][i] >= 0 else 'Unknown'
                        predicted_class = result['predicted_class_names'][i]
                        
                        test_results.append({
                            'filename': result['filenames'][i],
                            'model': model_info['name'],
                            'model_phase': model_info.get('phase', 'unknown'),
                            'qubits': model_info.get('qubits', 0),
                            'actual_disease': actual_class,
                            'predicted_disease': predicted_class,
                            'correct': actual_class == predicted_class if actual_class != 'Unknown' else 'N/A'
                        })
                    
                    if result['num_valid_samples'] > 0:
                        print(f"   ✅ Accuracy: {result['accuracy']:.4f} | F1: {result['f1_score']:.4f} | Valid samples: {result['num_valid_samples']}/{result['num_samples']}")
                    else:
                        print(f"   📋 Predictions made for {result['num_samples']} images (no ground truth)")
                
                except Exception as e:
                    print(f"❌ Error testing {model_info['name']}: {e}")
                    continue
            
            # Save test results
            if test_results and args.save_predictions:
                predictions_dir = workspace_path / 'predictions'
                predictions_dir.mkdir(exist_ok=True)
                
                test_df = pd.DataFrame(test_results)
                test_df.to_csv(predictions_dir / 'test_images_predictions.csv', index=False)
                
                print(f"\n📊 Test results saved to: {predictions_dir / 'test_images_predictions.csv'}")
                
                # Summary by model
                print(f"\n📈 TEST RESULTS SUMMARY:")
                print("=" * 50)
                
                for model_name in test_df['model'].unique():
                    model_results = test_df[test_df['model'] == model_name]
                    valid_results = model_results[model_results['correct'] != 'N/A']
                    
                    if len(valid_results) > 0:
                        accuracy = (valid_results['correct'] == True).sum() / len(valid_results)
                        print(f"{model_name:<35} | Accuracy: {accuracy:.4f} ({(valid_results['correct'] == True).sum()}/{len(valid_results)})")
                    else:
                        print(f"{model_name:<35} | No ground truth available")
                
                # Show sample predictions
                print(f"\n📋 SAMPLE PREDICTIONS:")
                print("-" * 80)
                sample_results = test_df.head(10)
                for _, row in sample_results.iterrows():
                    status = "✅" if row['correct'] == True else "❌" if row['correct'] == False else "❓"
                    print(f"{status} {row['filename']:<20} | Predicted: {row['predicted_disease']:<30} | Actual: {row['actual_disease']}")
        
        else:
            # Normal validation mode
            results = predictor.run_evaluation(
                model_pattern=args.model,
                save_predictions=args.save_predictions
            )
            
            # Print summary
            print(f"\n🎉 Evaluation completed! Results for {len(results)} models:")
            print("=" * 70)
            
            # Sort by accuracy
            sorted_results = sorted(results.items(), key=lambda x: x[1]['accuracy'], reverse=True)
            
            for rank, (model_name, result) in enumerate(sorted_results, 1):
                print(f"{rank}. {model_name:<25} | Acc: {result['accuracy']:.4f} | "
                      f"F1: {result['f1_score']:.4f} | Samples: {result['num_samples']}")
            
            # Best model
            best_model, best_result = sorted_results[0]
            print(f"\n🏆 Best Model: {best_model} (Accuracy: {best_result['accuracy']:.4f})")
            
            if args.save_predictions:
                predictions_dir = workspace_path / 'predictions'
                print(f"\n📊 Detailed results saved to: {predictions_dir}")
                print(f"💡 View 'model_comparison_by_phase.csv' for summary metrics")
    
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return 1
    
    return 0


if __name__ == '__main__':
    exit(main())