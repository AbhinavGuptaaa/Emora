from fastapi import FastAPI
import re
from pydantic import BaseModel, Field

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









"""
3. Request and Response Schemas                                         (In which format should we take and give the request)
A. Text Input -> Input schema the text sent by user.                    (How you want to take text in input by user)
B. Prediciton Response -> Output schema the emotion to predict. -done   (how will be the response)
C. Health Response (Server health check)                                (Is the server active or not)
"""


class TextInput(BaseModel):
    text : str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="The sentence to analyze",
        json_schema_extra={"example": "I feel so happy and excited"}
        )



class PredictionResponse(BaseModel):
    text: str
    predicted_emotion: str
    confidence : float
    all_probabilites: dict[str, float]



class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
