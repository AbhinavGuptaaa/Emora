<div align="center">
  <a href="https://emora-kiti.onrender.com/"><img src="frontend/emora.svg" alt="" width="64"></a>
  <h1>Emora</h1>
  <p><strong>How does it feel?</strong> Explore the emotions behind a sentence.</p>
  <p>
    <a href="https://emora-kiti.onrender.com/"><strong>Try Emora</strong></a> &nbsp;·&nbsp;
    <a href="https://emora-kiti.onrender.com/docs">Interactive API</a> &nbsp;·&nbsp;
    <a href="Emotion_Sentiment_Prediction.ipynb">Training notebook</a> &nbsp;·&nbsp;
    <a href="#model-evaluation">Model evaluation</a>
  </p>
  <p>
    <img alt="Python 3.14" src="https://img.shields.io/badge/Python-3.14-3776AB?style=flat-square&amp;logo=python&amp;logoColor=white">
    <img alt="TensorFlow 2.22.1" src="https://img.shields.io/badge/TensorFlow-2.22.1-E67113?style=flat-square&amp;logo=tensorflow&amp;logoColor=white">
    <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-007E73?style=flat-square&amp;logo=fastapi&amp;logoColor=white">
    <img alt="Bidirectional GRU" src="https://img.shields.io/badge/Model-BiGRU-7144ED?style=flat-square">
    <img alt="Deployed on Render" src="https://img.shields.io/badge/Render-211E33?style=flat-square&amp;logo=render&amp;logoColor=white">
  </p>
</div>

Emora classifies short English text into **sadness, joy, love, anger, fear, or surprise**. A bidirectional gated recurrent unit (BiGRU) model reads the words in both directions. FastAPI serves the model and the web app, where you can compare all six scores.

**[Validation results](#model-evaluation)** &nbsp; 93.40% accuracy · 91.17% macro F1 · 2,000 English texts

<p align="center">
  <a href="https://emora-kiti.onrender.com/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/images/emora-dark.jpg">
      <img src="docs/images/emora-light.jpg" alt="Emora classifies ‘I am deeply in love with you.’ as Love with a score of 97.89% and ranks all six emotions." width="820">
    </picture>
  </a>
</p>


## Try it

Open the [live demo](https://emora-kiti.onrender.com/), select an animated face or enter a sentence, then click **Analyze emotion**. You can also press <kbd>⌘</kbd> + <kbd>Enter</kbd> on Mac or <kbd>Ctrl</kbd> + <kbd>Enter</kbd> on Windows and Linux.

Try changing the end of a sentence. Both examples below contain *love*, but the second gives the model another cue.

| Input | Top prediction | Model score |
| :--- | :--- | ---: |
| I love you | Love | 85.83% |
| I love you, but I am furious. | Anger | 99.72% |

The scores come from a local run of the tuned model. A high score means the model strongly favors one label. It cannot tell you how intensely someone feels.

- **Explore the result.** Compare the ranked probability bars, copy a summary, or reopen one of the last ten analyses from History.
- **Choose a theme.** The responsive interface supports light and dark modes, keyboard submission, and reduced motion.
- **Check the connection.** The status button calls [`/health`](https://emora-kiti.onrender.com/health) and lets you retry if the server is starting up.

**Privacy** — Submitting text sends it to the FastAPI server. The app keeps prediction history in the current tab’s memory. Clearing history, reloading, or closing the tab removes it. The browser saves the theme preference separately.

## Run locally

Use Python 3.14 and Git. The repository includes the trained model and tokenizer, so you can run predictions without a training job, API key, database, or frontend build.

```bash
git clone https://github.com/AbhinavGuptaaa/Emora.git
cd Emora
python3.14 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

On Windows PowerShell, use `py -3.14 -m venv .venv` and `.\.venv\Scripts\Activate.ps1` for the environment steps.

Run Uvicorn from the repository root so the relative paths to `Artifacts/` and `frontend/` resolve. Once startup finishes, open the [local app](http://127.0.0.1:8000/) or [Swagger UI](http://127.0.0.1:8000/docs).

## API reference

| Method | Path | Purpose |
| :--- | :--- | :--- |
| GET | [`/`](https://emora-kiti.onrender.com/) | Serve the web interface |
| GET | [`/health`](https://emora-kiti.onrender.com/health) | Check server status and whether the model is loaded |
| POST | `/predict` | Classify one sentence and return six probabilities |
| GET | [`/docs`](https://emora-kiti.onrender.com/docs) | Test requests in Swagger UI |
| GET | [`/openapi.json`](https://emora-kiti.onrender.com/openapi.json) | Read the machine-readable API schema |

### Predict an emotion

```bash
curl -X POST http://127.0.0.1:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"text":"I am deeply in love with you."}'
```

The response echoes the original text. The example below rounds the scores to six decimal places.

```json
{
  "text": "I am deeply in love with you.",
  "predicted_emotion": "love",
  "confidence": 0.978927,
  "all_probabilities": {
    "sadness": 0.000045,
    "joy": 0.020213,
    "love": 0.978927,
    "anger": 0.000494,
    "fear": 0.000199,
    "surprise": 0.000121
  }
}
```

`confidence` is the highest value in `all_probabilities`. Multiply it by 100 to get the percentage shown in the interface.

| Status | Meaning |
| :--- | :--- |
| `200` | The prediction succeeded. |
| `422` | The request failed validation. Send a JSON object with a `text` string of 1–2,000 characters. |
| `503` | The prediction handler could not find the model or tokenizer in memory. Check service health and the startup logs. |

## How prediction works

FastAPI loads the Keras model and tokenizer once per server process at startup. The browser sends each request to the same service that hosts the page.

```mermaid
flowchart LR
    A["English text"] --> B["Clean and tokenize"]
    B --> C["50 token IDs"]
    C --> D["Tuned BiGRU"]
    D --> E["Six scores"]
    style D fill:#7144ed,color:#fff,stroke:#5735bc
```

1. **Clean.** The API lowercases the text, removes straight apostrophes, replaces characters outside ASCII letters, digits, and whitespace with spaces, then collapses extra whitespace.
2. **Encode.** The saved Keras tokenizer maps words to IDs with a vocabulary limit of 10,000. Short sequences get zeros at the end. Longer sequences keep the first 50 tokens.
3. **Read in both directions.** Each token has a 300-dimensional embedding. Two bidirectional GRU layers use 128 and 64 units per direction, respectively. During training, each layer is followed by 50% dropout.
4. **Rank.** A six-unit softmax layer produces the probabilities. The API selects the highest score and maps it to the dataset’s label order. The browser sorts the bars by score.

### Why there are two models

The original model classified “I am deeply in love with you.” as **Anger (93.49%)**. The tuned model classifies it as **Love (97.89%)**.

An adjustment learned from handwritten examples changes the embedding of the exact token `love`. A second component uses the surrounding words to control the size of that adjustment. The original GRU layers and classifier still decide the label. This makes it possible for “I love you, but I am furious.” to stay in the anger class.

These are targeted examples, selected to illustrate the change. The evaluation below measures both models on a separate collection of sentences.

## Model evaluation

Both saved models were evaluated on all 2,000 examples in the [`dair-ai/emotion` validation split](https://huggingface.co/datasets/dair-ai/emotion/viewer/split/validation) using the same preprocessing, tokenizer, and 50-token limit as the API. Macro F1 gives each emotion equal weight, even though the split contains 704 joy examples and only 81 surprise examples.

| Saved model | Correct | Accuracy | Macro F1 | Love F1 |
| :--- | ---: | ---: | ---: | ---: |
| Original BiGRU | 1,867 / 2,000 | 93.35% | 91.11% | 86.56% |
| **Tuned BiGRU · served by FastAPI** | **1,868 / 2,000** | **93.40%** | **91.17%** | **86.86%** |

The tuned model got one additional prediction right overall. The difference is too small to establish a general improvement. The clearest effect is on specific phrases containing *love*.

<details>
<summary><strong>Per-emotion results for the tuned model</strong></summary>

| Emotion | Precision | Recall | F1 | Examples |
| :--- | ---: | ---: | ---: | ---: |
| Sadness | 97.39% | 94.91% | 96.13% | 550 |
| Joy | 95.95% | 94.18% | 95.05% | 704 |
| Love | 83.08% | 91.01% | 86.86% | 178 |
| Anger | 91.38% | 96.36% | 93.81% | 275 |
| Fear | 92.82% | 85.38% | 88.94% | 212 |
| Surprise | 80.65% | 92.59% | 86.21% | 81 |

</details>

<details>
<summary><strong>Reproduce the evaluation without retraining</strong></summary>

Run these commands from the project root in the activated environment. The download uses a pinned [dataset revision](https://huggingface.co/datasets/dair-ai/emotion/tree/cab853a1dbdf4c42c2b3ef2173804746df8825fe/split). The evaluation ran on Python 3.12, TensorFlow CPU 2.22.1, and NumPy 2.3.5 on Linux.

```bash
python -m pip install pyarrow scikit-learn
curl -fL 'https://huggingface.co/datasets/dair-ai/emotion/resolve/cab853a1dbdf4c42c2b3ef2173804746df8825fe/split/validation-00000-of-00001.parquet' -o validation.parquet
```

Save the following code as `evaluate.py` beside `main.py` and run `python evaluate.py`. It loads each model once and prints its accuracy, macro F1, and classification report.

```python
import pickle
import numpy as np
import pyarrow.parquet as pq
from sklearn.metrics import classification_report, f1_score
from main import emotion_labels, load_model, max_sequence_length, pad_sequences, preprocess_text, tokenizer_path

data = pq.read_table("validation.parquet").to_pydict()
with open(tokenizer_path, "rb") as f:
    tokenizer = pickle.load(f)
texts = [preprocess_text(t) for t in data["text"]]
x = pad_sequences(tokenizer.texts_to_sequences(texts), maxlen=max_sequence_length,
                  padding="post", truncating="post")
y = np.asarray(data["label"])
assert x.shape == (2000, 50)
for name in ("BiGRU_Model", "BiGRU_LoveTuned"):
    model = load_model(f"Artifacts/{name}.keras", compile=False)
    pred = model.predict(x, batch_size=64, verbose=0).argmax(axis=1)
    print(name, (pred == y).sum(), (pred == y).mean(), f1_score(y, pred, average="macro"))
    print(classification_report(y, pred, target_names=emotion_labels, digits=4))
```

</details>

<details>
<summary><strong>Training notebook and the original 92.20% result</strong></summary>

The [notebook](Emotion_Sentiment_Prediction.ipynb) explores class frequencies, fits a tokenizer on 16,000 training examples, and compares four recurrent networks. Training uses balanced class weights and early stopping. The BiGRU uses Adam and sparse categorical cross-entropy.

| Architecture | Accuracy recorded in the notebook |
| :--- | ---: |
| Simple RNN | 34.55% |
| Stacked LSTM | 13.75% |
| Stacked GRU | 33.00% |
| Original bidirectional GRU | 92.20% |

The notebook uses the dataset’s **test** split for early stopping and for the final comparison. These values describe the recorded training runs. The validation results above use the separate **validation** split, which the notebook does not use for model selection.

To explore the notebook, install its extra packages in a separate working copy. Running the export cell writes a tokenizer to `Artifacts/tokenizer.pkl`. Keep the existing tokenizer paired with the deployed model.

```bash
python -m pip install jupyterlab datasets pandas matplotlib seaborn scikit-learn
python -m jupyter lab Emotion_Sentiment_Prediction.ipynb
```

The export cell spells the baseline filename `BiGRU_Modle.keras`. The checked-in baseline is `BiGRU_Model.keras`. The notebook trains the original architecture. Recreating the tuned artifact requires the separate embedding adjustment.

</details>

## Repository guide

| Path | Role |
| :--- | :--- |
| [`main.py`](main.py) | FastAPI lifespan, input validation, preprocessing, inference, and static file serving |
| [`Artifacts/BiGRU_LoveTuned.keras`](Artifacts/BiGRU_LoveTuned.keras) | Active model loaded at startup |
| [`Artifacts/BiGRU_Model.keras`](Artifacts/BiGRU_Model.keras) | Original model retained for comparison |
| [`Artifacts/tokenizer.pkl`](Artifacts/tokenizer.pkl) | Fitted word-to-ID mapping shared by both models |
| [`frontend/`](frontend/) | HTML, CSS, JavaScript, animated SVG faces, logo, and local fonts |
| [`Emotion_Sentiment_Prediction.ipynb`](Emotion_Sentiment_Prediction.ipynb) | Dataset exploration, training, model comparison, and confusion matrix |
| [`requirements.txt`](requirements.txt) · [`runtime.txt`](runtime.txt) | Serving dependencies and the project's Python version reference |

## Deploy on Render

Create a **Web Service** from the GitHub repository. Keep the repository root as the working directory. FastAPI serves both the interface and the API, so one service is enough.

| Setting | Value |
| :--- | :--- |
| Runtime | Python 3 |
| Branch | `main` |
| Environment variable | `PYTHON_VERSION=3.14.10` |
| Build command | `python -m pip install -r requirements.txt` |
| Start command | `python -m uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Health check path | `/health` |

Use Render’s [Python version setting](https://render.com/docs/python-version) to pin the runtime explicitly. After deployment, open `/health` and check for the following response.

```json
{"status":"Server is running","model_loaded":true}
```

<details>
<summary><strong>Troubleshooting startup</strong></summary>

- **TensorFlow fails with `_tf_api_names`.** Check that the build installed `numpy==2.3.5` alongside TensorFlow 2.22.1. If Render cached an older build, select **Manual Deploy → Clear build cache & deploy**.
- **No open ports detected.** Look for the first Python traceback in the logs. An import or model-loading failure can stop startup before Uvicorn opens the [assigned port](https://render.com/docs/web-services#port-binding).
- **A file is missing.** Check the capitalization of `Artifacts/`, the exact model filename, and the working directory. Use the tokenizer that shipped with the model.

</details>

## Limitations

Emora always selects one of six labels, even for neutral or mixed sentences. Sarcasm, negation, and short phrases can lead to confident errors. Text after the first 50 tokens has no effect on the prediction. Emoji and letters outside the English alphabet are removed during preprocessing.

## Credits

Developed by [Abhinav Gupta](https://github.com/AbhinavGuptaaa) with the [DAIR.AI Emotion dataset](https://huggingface.co/datasets/dair-ai/emotion).

<p align="center">
  <a href="https://emora-kiti.onrender.com/"><strong>Open Emora</strong></a> &nbsp;·&nbsp;
  <a href="https://github.com/AbhinavGuptaaa/Emora/issues">Report an issue</a> &nbsp;·&nbsp;
  <a href="#try-it">Try the examples</a>
</p>
