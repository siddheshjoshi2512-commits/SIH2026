import os
import sys
import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier

def check_or_train_model(data_path="complaints_dataset.csv"):
    """
    Checks if a trained model exists. If not, it trains one using the dataset.
    """
    model_path = "models/risk_classifier.pkl"
    vec_path = "models/tfidf_vectorizer.pkl"
    
    if os.path.exists(model_path) and os.path.exists(vec_path):
        print("[System]: Pre-trained model found. Initializing resources...")
        return joblib.load(model_path), joblib.load(vec_path)
        
    if not os.path.exists(data_path):
        print(f"\n[Error]: Missing source file '{data_path}'.")
        print("Please place the complaints CSV file in this directory to start training.")
        sys.exit(1)
        
    print("\n[System]: First-time startup. Building classification engine...")
    df = pd.read_csv(data_path)
    
    X = df['Description']
    y = df['Risk_Level']
    
    X_train, _, y_train, _ = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    vectorizer = TfidfVectorizer(stop_words='english', max_features=1500, ngram_range=(1, 2))
    X_train_vec = vectorizer.fit_transform(X_train)
    
    model = RandomForestClassifier(n_estimators=150, max_depth=20, random_state=42, class_weight='balanced')
    model.fit(X_train_vec, y_train)
    
    os.makedirs("models", exist_ok=True)
    joblib.dump(model, model_path)
    joblib.dump(vectorizer, vec_path)
    print("[System]: Model generated and saved successfully inside 'models/'\n")
    
    return model, vectorizer

def get_action_protocol(risk_level):
    """
    Returns automated actionable triage directions based on risk category
    """
    protocols = {
        "HIGH": "🚨 CRITICAL ACTION REQUIRED: Route to legal counsel and operations head within 1 hour.",
        "MEDIUM": "⚠️ STANDARD ESCALATION: Route to dedicated support supervisor. SLA resolution within 24 hours.",
        "LOW": "✅ STANDARD QUEUE: File under standard log. Resolve via routine customer automated templates."
    }
    return protocols.get(risk_level.upper(), "Standard review queue.")

def predict_risk(text, model, vectorizer):
    """
    Takes clean raw text input, creates probability distributions, and displays output metrics
    """
    clean_text = text.strip()
    if not clean_text:
        print("❌ System Note: Complaint entry text blank. Please provide standard context details.")
        return

    # Process and transform the single text input array
    vec_text = vectorizer.transform([clean_text])
    
    prediction = str(model.predict(vec_text)[0]).upper()
    probabilities = model.predict_proba(vec_text)[0]
    prob_dict = dict(zip([cls.upper() for cls in model.classes_], probabilities))
    
    # Render operational metrics card
    print("\n" + "═"*60)
    print(f"  CLASSIFICATION RESULT: [{prediction}] RISK IDENTIFIED")
    print("═"*60)
    print("  Confidence Metrics Breakdown:")
    for risk_class in ["HIGH", "MEDIUM", "LOW"]:
        if risk_class in prob_dict:
            score = prob_dict[risk_class]
            print(f"    • {risk_class:<7} Probability : {score:.2%}")
            
    print("─"*60)
    print(f"  Triage Protocol:")
    print(f"  {get_action_protocol(prediction)}")
    print("═"*60 + "\n")

if __name__ == "__main__":
    # 1. Pipeline loader verification step
    model, vectorizer = check_or_train_model("complaints_dataset.csv")
    
    print("╔" + "═"*58 + "╗")
    print("║" + " "*12 + "INTELLIGENT COMPLAINT RISK ENGINE v2" + " "*12 + "║")
    print("╚" + "═"*58 + "╝")
    print("  Paste or type text details below to calculate structural threat level.")
    print("  To exit or safely close the application tool, type 'exit'.\n")
    
    # 2. Main interface application engine loop
    while True:
        try:
            user_input = input("📝 Text Input Query: ")
            
            if user_input.strip().lower() in ['exit', 'quit', 'q', 'close']:
                print("\nShutting down predictive runtime. Operations complete.")
                break
                
            predict_risk(user_input, model, vectorizer)
            
        except KeyboardInterrupt:
            print("\n\nSystem interrupted via console command. Exiting.")
            break


