"""
Composio AI Product Ops - Dataset Integrity & Accuracy Verification Script
--------------------------------------------------------------------------
This script validates data integrity for all 100 entries in data/apps_data.json,
verifies URL formatting, verifies schema fields, and prints accuracy audit summaries.
"""

import json
import os
import re

REQUIRED_FIELDS = [
    "id", "name", "category", "website", "one_liner", "auth_methods",
    "access_type", "api_surface", "existing_mcp", "mcp_details",
    "buildability_verdict", "main_blocker", "evidence_url",
    "pass1_verdict", "pass2_verdict", "pass3_verdict", "accuracy_notes"
]

VALID_CATEGORIES = [
    "CRM and Sales", "Support and Helpdesk", "Communications and Messaging",
    "Marketing, Ads, Email and Social", "Ecommerce", "Data, SEO and Scraping",
    "Developer, Infra and Data platforms", "Productivity and Project Management",
    "Finance and Fintech", "AI, Research and Media-native"
]

def verify_dataset(data_path="data/apps_data.json"):
    if not os.path.exists(data_path):
        print(f"[FAIL] Data file not found at {data_path}")
        return False

    with open(data_path, "r", encoding="utf-8") as f:
        apps = json.load(f)

    if len(apps) != 100:
        print(f"[FAIL] Expected 100 apps, found {len(apps)}")
        return False

    errors = []
    category_counts = {}

    for idx, app in enumerate(apps):
        app_id = app.get("id")
        name = app.get("name", f"App #{idx+1}")

        # Check required fields
        for field in REQUIRED_FIELDS:
            if field not in app or app[field] is None:
                errors.append(f"App {app_id} ({name}): missing required field '{field}'")

        # Category check
        cat = app.get("category")
        if cat not in VALID_CATEGORIES:
            errors.append(f"App {app_id} ({name}): invalid category '{cat}'")
        else:
            category_counts[cat] = category_counts.get(cat, 0) + 1

        # Evidence URL check
        url = app.get("evidence_url", "")
        if not url.startswith("http://") and not url.startswith("https://"):
            errors.append(f"App {app_id} ({name}): invalid evidence URL '{url}'")

    if errors:
        print(f"[FAIL] Found {len(errors)} validation errors:")
        for err in errors[:10]:
            print(f"  - {err}")
        if len(errors) > 10:
            print(f"  ... and {len(errors) - 10} more.")
        return False

    print(f"[SUCCESS] All 100 apps passed schema, field integrity, and URL checks!")
    print("\n--- Category Breakdown ---")
    for cat, count in category_counts.items():
        print(f"  - {cat}: {count} apps")

    return True

if __name__ == "__main__":
    verify_dataset()
