import io
import sys
import types
from pathlib import Path
from unittest.mock import MagicMock

import pytest

# Ensure yolo-service/ is importable regardless of pytest working directory
sys.path.insert(0, str(Path(__file__).resolve().parent))

try:
    import flask_cors  # noqa: F401
except ModuleNotFoundError:
    stub = types.ModuleType("flask_cors")
    stub.CORS = lambda app: app
    sys.modules["flask_cors"] = stub

import app as yolo_app  # noqa: E402


@pytest.fixture()
def client():
    yolo_app.app.config["TESTING"] = True
    with yolo_app.app.test_client() as test_client:
        yield test_client


def test_health_endpoint(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.get_json() == {"status": "AI service is running with YOLO support"}


@pytest.mark.parametrize(
    ("description", "expected_type"),
    [
        ("Deep pothole and broken asphalt crack on road", "Pothole"),
        ("Overflowing garbage heap with plastic waste and trash", "Garbage"),
        ("Burst water pipe flooding the street and leaking", "Water Leak"),
        ("Broken streetlight lamp and bulb causing dark road", "Streetlight Damage"),
        ("Unrelated noise issue at midnight", "Other"),
        ("", "Other"),
    ],
)
def test_analyze_description(description, expected_type):
    result = yolo_app.analyze_description(description)
    assert result["issue_type"] == expected_type
    assert 0.5 <= result["confidence"] <= 0.95


def test_classify_returns_400_when_empty(client):
    res = client.post("/classify", data={})
    assert res.status_code == 400
    assert "error" in res.get_json()


def test_classify_json_and_form_text_fallback(client):
    json_res = client.post(
        "/classify",
        json={"description": "Large pothole on highway pavement"},
    )
    assert json_res.status_code == 200
    assert json_res.get_json()["issue_type"] == "Pothole"

    form_res = client.post(
        "/classify",
        data={"description": "Water leaking from broken pipe"},
    )
    assert form_res.status_code == 200
    assert form_res.get_json()["issue_type"] == "Water Leak"


@pytest.mark.parametrize(
    ("coco_label", "expected_issue"),
    [
        ("bottle", "Garbage"),
        ("traffic light", "Streetlight Damage"),
        ("fire hydrant", "Water Leak"),
    ],
)
def test_classify_image_with_mock_yolo(client, monkeypatch, coco_label, expected_issue):
    fake_box = types.SimpleNamespace(cls=0)
    fake_result = types.SimpleNamespace(boxes=[fake_box])
    fake_model = MagicMock(return_value=[fake_result])
    fake_model.names = {0: coco_label}

    fake_image = types.SimpleNamespace(open=lambda stream: types.SimpleNamespace(convert=lambda mode: object()))
    monkeypatch.setattr(yolo_app, "model", fake_model)
    monkeypatch.setattr(yolo_app, "Image", fake_image, raising=False)

    res = client.post(
        "/classify",
        data={"image": (io.BytesIO(b"fake-png-bytes"), "issue.png")},
        content_type="multipart/form-data",
    )
    assert res.status_code == 200
    body = res.get_json()
    assert body["issue_type"] == expected_issue
    assert body["confidence"] == 0.85
    assert coco_label in body["reason"]
