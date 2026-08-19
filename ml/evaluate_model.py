"""
ml/evaluate_model.py
====================
Model Evaluation Pipeline for GovFlow MVP-1.

This script evaluates the trained urgency model on either:
  1. A provided CSV dataset containing 'text' and 'true_label' columns.
  2. A newly generated synthetic test set (if no CSV is provided).

It outputs a comprehensive evaluation report including:
  - Accuracy, Precision, Recall, F1-Score
  - Confusion Matrix
  - Detailed per-class metrics
  - Example misclassifications

Usage:
  python -m ml.evaluate_model                   # Evaluate on synthetic data
  python -m ml.evaluate_model path/to/data.csv  # Evaluate on real dataset
"""

import sys
import logging
from pathlib import Path
import json

import numpy as np
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score

from ml.train_urgency_model import load_model, _generate_samples_from_rules
from ml.urgency_scorer import RULES_PATH

logging.basicConfig(level=logging.INFO, format="%(levelname)s | %(message)s")
logger = logging.getLogger(__name__)

def evaluate_on_data(X_test, y_test, model_bundle, label_encoder):
    """Run evaluation and print detailed metrics."""
    logger.info("Running inference on test data...")
    
    char_vec = model_bundle["char_vectorizer"]
    word_vec = model_bundle["word_vectorizer"]
    clf = model_bundle["classifier"]
    label_names = model_bundle["label_names"]
    
    from scipy.sparse import hstack
    X_char = char_vec.transform(X_test)
    X_word = word_vec.transform(X_test)
    X = hstack([X_char, X_word])
    
    y_pred = clf.predict(X)
    
    print("\n" + "="*60)
    print("📊 MODEL EVALUATION REPORT")
    print("="*60)
    
    acc = accuracy_score(y_test, y_pred)
    print(f"\n✅ Overall Accuracy: {acc:.4f} ({acc*100:.2f}%)")
    print(f"Total Test Samples: {len(y_test)}")
    
    print("\n📋 Detailed Classification Report:")
    # Ensure target names are ordered correctly 0, 1, 2, 3
    target_names = [label_names[i] for i in sorted(label_names.keys())]
    print(classification_report(y_test, y_pred, target_names=target_names))
    
    print("\n🧮 Confusion Matrix (True \\ Predicted):")
    cm = confusion_matrix(y_test, y_pred)
    
    # Print formatted confusion matrix
    header = f"{'':<12} | " + " | ".join([f"{name:<8}" for name in target_names])
    print(header)
    print("-" * len(header))
    for i, name in enumerate(target_names):
        row_str = f"{name:<12} | " + " | ".join([f"{cm[i][j]:<8}" for j in range(len(target_names))])
        print(row_str)

    # Show some misclassifications
    print("\n🔍 Example Misclassifications:")
    misclassified_indices = np.where(y_pred != y_test)[0]
    
    if len(misclassified_indices) == 0:
        print("  None! Model performed perfectly on this test set.")
    else:
        # Show up to 5 examples
        for idx in misclassified_indices[:5]:
            true_l = target_names[y_test[idx]]
            pred_l = target_names[y_pred[idx]]
            text = X_test[idx].replace('\n', ' ')
            print(f"  [True: {true_l:^8} | Pred: {pred_l:^8}] Text: {text[:80]}...")


def run_evaluation(csv_path=None):
    try:
        model_bundle, label_encoder = load_model()
    except Exception as e:
        logger.error(e)
        sys.exit(1)
        
    logger.info(f"Loaded Model Version: {model_bundle.get('version', 'N/A')}")
    
    if csv_path:
        path = Path(csv_path)
        if not path.exists():
            logger.error(f"Dataset not found: {csv_path}")
            sys.exit(1)
            
        logger.info(f"Loading real dataset from {csv_path}...")
        import pandas as pd
        df = pd.read_csv(csv_path)
        
        if 'text' not in df.columns or 'true_label' not in df.columns:
            logger.error("CSV must contain 'text' and 'true_label' columns.")
            sys.exit(1)
            
        X_test = df['text'].tolist()
        y_test = df['true_label'].tolist()
        
    else:
        logger.info("No CSV provided. Generating synthetic test dataset...")
        with open(RULES_PATH, "r", encoding="utf-8") as f:
            rules = json.load(f)
            
        # Generate a smaller set strictly for testing (different random seed)
        X_test, y_test = _generate_samples_from_rules(rules, samples_per_class=40, random_seed=999)
        logger.info(f"Generated {len(X_test)} synthetic test samples.")

    evaluate_on_data(X_test, y_test, model_bundle, label_encoder)


if __name__ == "__main__":
    csv_file = sys.argv[1] if len(sys.argv) > 1 else None
    run_evaluation(csv_file)
