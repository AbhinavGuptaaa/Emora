from fastapi import FastAPI
import re

app = FastAPI()

@app.get('/')
def greet():
    return {'Hello Abhi..'}


"""
1. We are going to make some constants like:
A. Model Path (BiGRU)
B. Tokenizer Path
C. Max Sequence Length (Padding 50 length, if end up empty will be filled with 0's)
D. Emotion Labels (6 types of emotions)
E. Emotion emojis 
"""

#A. Model Path (BiGRU)
model_path = "Artifacts/BiGRU_Model.keras"

#B. Tokenizer Path
tokenizer_path = "Artifacts/tokenizer.pkl"

#C. Max Sequence Length
max_sequence_length = 50

#D. Emotion Labels
emotion_labels = ["sadness", "joy", "love", "anger", "fear", "surprise"]

#E. Emotion emojis
EMOTION_EMOJIS = {
    "sadness": "😢",
    "joy": "😄",
    "love": "❤️",
    "anger": "😠",
    "fear": "😨",
    "surprise": "😲",
}









"""
2. Preprocess the upcoming text
Cleans raw text so it matches the format used while training.
    A. Converting the text to lowercase.
    B. Removing apostrophes (e.g can't -> cant).
    C. Removing Special Characters and Punctuation.
    D. Removing extra spaces 
"""


def preprocess_text(text: str)->str:
    text = text.lower()
    text = re.sub(r"'","",text)
    text = re.sub(r"[^a-z0-9\s]"," ", text)
    text = re.sub(r"\s+", " ",text).strip()
    return text
