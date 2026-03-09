"""Category seed data loader."""
import json
from pathlib import Path


def load_categories() -> list[dict]:
    """Load categories from static JSON file."""
    json_path = Path(__file__).parent / "categories.json"
    with open(json_path, "r", encoding="utf-8") as f:
        return json.load(f)


SEED_CATEGORIES = load_categories()
