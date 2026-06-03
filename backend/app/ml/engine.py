"""
VoyageX ML Engine — Lightweight practical ML models
Uses scikit-learn with synthetic training data for:
  - Budget prediction (Linear Regression + Random Forest)
  - Crowd prediction (Random Forest classifier)
  - Destination recommendation scoring (KNN-based)
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.linear_model import LinearRegression
from sklearn.neighbors import NearestNeighbors
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.pipeline import Pipeline
import logging

logger = logging.getLogger("voyagex")


# ─── Synthetic Training Data ─────────────────────────────────────────────────

def _make_budget_data(n=1000):
    np.random.seed(42)
    travel_types = ["luxury", "adventure", "family", "solo", "romantic", "eco", "cultural", "backpacker"]
    regions = ["europe", "asia", "americas", "africa", "oceania", "middle_east"]

    rows = []
    base_costs = {
        "luxury": 350, "romantic": 250, "family": 180,
        "adventure": 150, "cultural": 130, "solo": 100,
        "eco": 110, "backpacker": 60
    }
    region_mult = {
        "europe": 1.4, "americas": 1.3, "oceania": 1.3,
        "middle_east": 1.2, "asia": 0.9, "africa": 0.8
    }
    for _ in range(n):
        tt = np.random.choice(travel_types)
        region = np.random.choice(regions)
        duration = np.random.randint(3, 30)
        group = np.random.randint(1, 7)
        season_mult = np.random.uniform(0.8, 1.4)
        base = base_costs[tt] * region_mult[region] * season_mult
        daily = base * (1 + np.random.normal(0, 0.1))
        total = daily * duration * (1 + 0.15 * (group - 1))
        rows.append({
            "travel_type": tt, "region": region,
            "duration": duration, "group_size": group,
            "daily_cost": round(daily, 2),
            "total_cost": round(total, 2),
        })
    return pd.DataFrame(rows)


def _make_crowd_data(n=800):
    np.random.seed(7)
    months = list(range(1, 13))
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    times = ["early_morning", "morning", "afternoon", "evening", "night"]
    dest_types = ["beach", "museum", "market", "temple", "mountain", "city_center"]

    rows = []
    for _ in range(n):
        month = np.random.choice(months)
        day = np.random.choice(days)
        time = np.random.choice(times)
        dest = np.random.choice(dest_types)
        is_holiday = int(np.random.rand() < 0.1)

        # Crowd logic
        base = 0.4
        if month in [6, 7, 8, 12]: base += 0.25
        if day in ["Sat", "Sun"]: base += 0.2
        if time == "afternoon": base += 0.15
        if time == "early_morning": base -= 0.2
        if dest in ["beach", "city_center"]: base += 0.1
        if is_holiday: base += 0.3
        base = np.clip(base + np.random.normal(0, 0.08), 0, 1)
        level = "low" if base < 0.35 else ("medium" if base < 0.65 else "high")

        rows.append({
            "month": month, "day": day, "time_of_day": time,
            "dest_type": dest, "is_holiday": is_holiday,
            "crowd_score": round(base, 3), "crowd_level": level,
        })
    return pd.DataFrame(rows)


def _make_destination_features():
    """Feature matrix for 30 destinations for KNN recommendations."""
    destinations = [
        ("Bali", "beach", "adventure", 2, 4.7, 0.9),
        ("Kyoto", "cultural", "cultural", 3, 4.8, 0.7),
        ("Santorini", "beach", "romantic", 4, 4.9, 0.6),
        ("Patagonia", "mountain", "adventure", 3, 4.9, 0.3),
        ("Maldives", "beach", "luxury", 5, 5.0, 0.4),
        ("Iceland", "mountain", "adventure", 4, 4.8, 0.4),
        ("Tokyo", "city", "cultural", 3, 4.8, 0.9),
        ("Paris", "city", "romantic", 4, 4.7, 0.9),
        ("Safari-Kenya", "wildlife", "eco", 5, 4.9, 0.3),
        ("Amalfi", "coastal", "luxury", 4, 4.9, 0.5),
        ("Machu Picchu", "mountain", "adventure", 3, 5.0, 0.4),
        ("Amsterdam", "city", "cultural", 3, 4.6, 0.8),
        ("New Zealand", "mountain", "adventure", 3, 4.8, 0.5),
        ("Chiang Mai", "cultural", "backpacker", 1, 4.6, 0.7),
        ("Cappadocia", "cultural", "adventure", 2, 4.8, 0.5),
        ("Porto", "city", "cultural", 2, 4.7, 0.7),
        ("Singapore", "city", "luxury", 4, 4.7, 0.9),
        ("Serengeti", "wildlife", "eco", 5, 4.9, 0.2),
        ("Dubrovnik", "coastal", "cultural", 3, 4.7, 0.6),
        ("Rajasthan", "cultural", "cultural", 2, 4.7, 0.6),
        ("Norway Fjords", "mountain", "eco", 4, 4.9, 0.4),
        ("Cuba", "beach", "cultural", 2, 4.5, 0.5),
        ("Zanzibar", "beach", "eco", 2, 4.6, 0.3),
        ("Swiss Alps", "mountain", "luxury", 5, 4.8, 0.5),
        ("Vietnam", "cultural", "backpacker", 1, 4.6, 0.7),
        ("Morocco", "cultural", "adventure", 2, 4.5, 0.6),
        ("Galápagos", "wildlife", "eco", 5, 5.0, 0.2),
        ("Barcelona", "city", "cultural", 3, 4.7, 0.9),
        ("Fiji", "beach", "luxury", 4, 4.8, 0.3),
        ("Nepal Trek", "mountain", "adventure", 2, 4.9, 0.4),
    ]

    type_map = {"beach": 0, "cultural": 1, "mountain": 2, "city": 3,
                "wildlife": 4, "coastal": 5}
    style_map = {"adventure": 0, "cultural": 1, "romantic": 2, "luxury": 3,
                 "eco": 4, "backpacker": 5}

    names, X = [], []
    for name, dtype, style, cost, rating, popularity in destinations:
        names.append(name)
        X.append([type_map.get(dtype, 0), style_map.get(style, 0),
                  cost, rating, popularity])
    return names, np.array(X, dtype=float)


# ─── Model Training ───────────────────────────────────────────────────────────

class VoyageXMLEngine:
    def __init__(self):
        self._budget_model = None
        self._crowd_model = None
        self._rec_model = None
        self._rec_names = None
        self._rec_X = None
        self._le_encoders: dict = {}
        self._scaler = StandardScaler()
        self._trained = False
        self._train()

    def _train(self):
        try:
            logger.info("Training VoyageX ML models...")

            # ── Budget Model ──────────────────────────────────────
            df_b = _make_budget_data()
            for col in ["travel_type", "region"]:
                le = LabelEncoder()
                df_b[f"{col}_enc"] = le.fit_transform(df_b[col])
                self._le_encoders[col] = le

            X_b = df_b[["travel_type_enc", "region_enc", "duration", "group_size"]].values
            y_b = df_b["total_cost"].values
            self._budget_model = RandomForestRegressor(n_estimators=80, random_state=42, n_jobs=-1)
            self._budget_model.fit(X_b, y_b)

            # ── Crowd Model ───────────────────────────────────────
            df_c = _make_crowd_data()
            for col in ["day", "time_of_day", "dest_type"]:
                le = LabelEncoder()
                df_c[f"{col}_enc"] = le.fit_transform(df_c[col])
                self._le_encoders[f"crowd_{col}"] = le

            X_c = df_c[["month", "day_enc", "time_of_day_enc", "dest_type_enc", "is_holiday"]].values
            y_c = df_c["crowd_level"].values
            self._crowd_model = RandomForestClassifier(n_estimators=60, random_state=42)
            self._crowd_model.fit(X_c, y_c)

            # ── Recommendation KNN ────────────────────────────────
            self._rec_names, self._rec_X = _make_destination_features()
            X_scaled = self._scaler.fit_transform(self._rec_X)
            self._rec_model = NearestNeighbors(n_neighbors=8, metric="euclidean")
            self._rec_model.fit(X_scaled)
            self._rec_X_scaled = X_scaled

            self._trained = True
            logger.info("ML models trained successfully ✓")
        except Exception as e:
            logger.error(f"ML training failed: {e}")

    # ── Budget Prediction ─────────────────────────────────────────────────────
    def predict_budget(self, destination: str, duration: int,
                       travel_type: str, group_size: int = 1,
                       season: str = "summer") -> dict:
        if not self._trained:
            return {"error": "Model not trained"}

        # Infer region from destination name (simple heuristic)
        region = self._infer_region(destination)
        try:
            tt_enc = self._le_encoders["travel_type"].transform([travel_type])[0]
        except Exception:
            tt_enc = 0
        try:
            reg_enc = self._le_encoders["region"].transform([region])[0]
        except Exception:
            reg_enc = 0

        X = np.array([[tt_enc, reg_enc, duration, group_size]])
        predicted_total = float(self._budget_model.predict(X)[0])
        daily = predicted_total / duration

        # Confidence interval using tree variance
        tree_preds = np.array([t.predict(X)[0] for t in self._budget_model.estimators_])
        std = float(np.std(tree_preds))

        return {
            "predicted_total_usd": round(predicted_total, 2),
            "daily_average_usd": round(daily, 2),
            "confidence_interval": {
                "low": round(max(0, predicted_total - 1.5 * std), 2),
                "high": round(predicted_total + 1.5 * std, 2),
            },
            "breakdown_estimate": {
                "accommodation": round(predicted_total * 0.35, 2),
                "food": round(predicted_total * 0.22, 2),
                "transport": round(predicted_total * 0.20, 2),
                "activities": round(predicted_total * 0.15, 2),
                "misc": round(predicted_total * 0.08, 2),
            },
            "region": region,
            "model": "RandomForest",
        }

    # ── Crowd Prediction ──────────────────────────────────────────────────────
    def predict_crowd(self, destination: str, date: str,
                      time_of_day: str = "morning") -> dict:
        if not self._trained:
            return {"error": "Model not trained"}

        try:
            from datetime import datetime as dt
            d = dt.strptime(date, "%Y-%m-%d")
            month = d.month
            day_name = d.strftime("%a")
        except Exception:
            month, day_name = 6, "Sat"

        dest_type = self._infer_dest_type(destination)
        is_holiday = int(month in [12, 1, 7, 8])

        try:
            day_enc = self._le_encoders["crowd_day"].transform([day_name])[0]
        except Exception:
            day_enc = 5
        try:
            time_enc = self._le_encoders["crowd_time_of_day"].transform([time_of_day])[0]
        except Exception:
            time_enc = 2
        try:
            dest_enc = self._le_encoders["crowd_dest_type"].transform([dest_type])[0]
        except Exception:
            dest_enc = 0

        X = np.array([[month, day_enc, time_enc, dest_enc, is_holiday]])
        level = self._crowd_model.predict(X)[0]
        proba = self._crowd_model.predict_proba(X)[0]
        classes = list(self._crowd_model.classes_)

        score_map = {"low": 0.2, "medium": 0.55, "high": 0.85}
        score = score_map.get(level, 0.5)

        return {
            "crowd_level": level,
            "crowd_score": round(score, 2),
            "probabilities": {c: round(float(p), 3) for c, p in zip(classes, proba)},
            "best_time": "early morning (6–9 AM)" if level == "high" else "any time",
            "recommendation": self._crowd_advice(level, time_of_day),
            "peak_months": ["Jun", "Jul", "Aug", "Dec"],
            "model": "RandomForest",
        }

    # ── Destination Recommendations ───────────────────────────────────────────
    def recommend_destinations(self, interests: list, budget_range: str,
                               travel_type: str, exclude: list = []) -> list:
        if not self._trained or self._rec_model is None:
            return []

        style_map = {"adventure": 0, "cultural": 1, "romantic": 2, "luxury": 3,
                     "eco": 4, "backpacker": 5}
        budget_map = {"budget": 1, "moderate": 2.5, "premium": 4, "luxury": 5}

        style_enc = style_map.get(travel_type, 0)
        cost_enc = budget_map.get(budget_range, 2.5)

        # Infer type from interests
        type_map_i = {"beach": 0, "nature": 2, "city": 3, "wildlife": 4, "mountain": 2}
        type_enc = 0
        for interest in interests:
            for k, v in type_map_i.items():
                if k.lower() in interest.lower():
                    type_enc = v
                    break

        query = self._scaler.transform([[type_enc, style_enc, cost_enc, 4.7, 0.6]])
        distances, indices = self._rec_model.kneighbors(query, n_neighbors=10)

        results = []
        for dist, idx in zip(distances[0], indices[0]):
            name = self._rec_names[idx]
            if name.lower() in [e.lower() for e in exclude]:
                continue
            score = max(0, 1 - dist / 5)
            results.append({
                "destination": name,
                "match_score": round(score * 100, 1),
                "distance_metric": round(float(dist), 3),
            })
            if len(results) >= 6:
                break

        return sorted(results, key=lambda x: x["match_score"], reverse=True)

    # ── Helpers ───────────────────────────────────────────────────────────────
    @staticmethod
    def _infer_region(destination: str) -> str:
        d = destination.lower()
        asia_kw = ["japan", "bali", "thailand", "india", "china", "vietnam", "korea",
                   "singapore", "malaysia", "indonesia", "nepal", "sri lanka"]
        europe_kw = ["france", "italy", "spain", "greece", "portugal", "germany",
                     "switzerland", "norway", "iceland", "uk", "amsterdam", "paris"]
        africa_kw = ["kenya", "tanzania", "morocco", "egypt", "zanzibar", "safari"]
        americas_kw = ["peru", "brazil", "argentina", "mexico", "colombia", "cuba",
                       "usa", "canada", "patagonia", "machu picchu"]
        oceania_kw = ["australia", "new zealand", "fiji", "bora bora", "maldives"]
        for kw in asia_kw:
            if kw in d: return "asia"
        for kw in europe_kw:
            if kw in d: return "europe"
        for kw in africa_kw:
            if kw in d: return "africa"
        for kw in americas_kw:
            if kw in d: return "americas"
        for kw in oceania_kw:
            if kw in d: return "oceania"
        return "asia"

    @staticmethod
    def _infer_dest_type(destination: str) -> str:
        d = destination.lower()
        if any(k in d for k in ["beach", "maldives", "bali", "fiji", "santorini"]):
            return "beach"
        if any(k in d for k in ["museum", "louvre", "gallery"]): return "museum"
        if any(k in d for k in ["market", "bazaar", "souk"]): return "market"
        if any(k in d for k in ["temple", "kyoto", "angkor", "petra"]): return "temple"
        if any(k in d for k in ["mountain", "alps", "himalaya", "patagonia"]): return "mountain"
        return "city_center"

    @staticmethod
    def _crowd_advice(level: str, time: str) -> str:
        if level == "high":
            return "Very crowded. Visit at dawn or dusk. Book skip-the-line tickets in advance."
        if level == "medium":
            return "Moderate crowds. Early morning visits recommended for best experience."
        return "Low crowds — ideal time to visit! Enjoy the destination without the rush."


# Singleton instance
_engine: VoyageXMLEngine | None = None

def get_ml_engine() -> VoyageXMLEngine:
    global _engine
    if _engine is None:
        _engine = VoyageXMLEngine()
    return _engine
