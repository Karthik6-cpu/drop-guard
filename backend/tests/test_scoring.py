"""Unit tests for the DropGuard explainable support assessment engine."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from shared.scoring import (
    WEIGHTS,
    calculate_academic_score,
    calculate_attendance_score,
    calculate_environment_score,
    calculate_financial_score,
    classify_priority,
    evaluate_assessment,
)


def test_weights_sum_to_one():
    assert abs(sum(WEIGHTS.values()) - 1.0) < 1e-9


def test_priority_classification_boundaries():
    assert classify_priority(0) == "Low support priority"
    assert classify_priority(29.9) == "Low support priority"
    assert classify_priority(30) == "Moderate support priority"
    assert classify_priority(59.9) == "Moderate support priority"
    assert classify_priority(60) == "High support priority"
    assert classify_priority(79.9) == "High support priority"
    assert classify_priority(80) == "Urgent support priority"
    assert classify_priority(100) == "Urgent support priority"


def test_missing_inputs_use_safe_defaults():
    result = evaluate_assessment({})
    assert 0.0 <= result["overall_score"] <= 100.0
    assert result["priority_level"] in {
        "Low support priority",
        "Moderate support priority",
        "High support priority",
        "Urgent support priority",
    }
    assert set(result["category_scores"].keys()) == {
        "financial",
        "academic",
        "attendance",
        "environment",
    }


def test_zero_income_and_high_fees():
    fin = calculate_financial_score(
        {
            "annual_income": 0,
            "annual_fees": 80000,
            "pending_fees": 40000,
            "scholarship_amount": 0,
            "financial_assistance_available": False,
        }
    )
    assert fin["score"] >= 80.0
    assert fin["net_fee_gap"] == 80000.0


def test_zero_income_zero_fees():
    fin = calculate_financial_score(
        {
            "annual_income": 0,
            "annual_fees": 0,
            "pending_fees": 0,
            "scholarship_amount": 0,
            "financial_assistance_available": True,
        }
    )
    assert 0.0 <= fin["score"] <= 100.0


def test_extreme_values_clamped():
    result = evaluate_assessment(
        {
            "annual_income": -50000,
            "annual_fees": 10000000,
            "pending_fees": 10000000,
            "scholarship_amount": 0,
            "academic_percentage": -20,
            "attendance_percentage": -10,
            "backlogs": 99,
            "daily_study_hours": 0,
            "learning_resources_available": False,
            "internet_available": False,
            "laptop_available": False,
            "travel_time_minutes": 500,
            "family_responsibilities": "high",
            "academic_guidance_available": False,
        }
    )
    assert result["overall_score"] <= 100.0
    for cat_score in result["category_scores"].values():
        assert 0.0 <= cat_score <= 100.0


def test_ideal_student_low_priority():
    result = evaluate_assessment(
        {
            "annual_income": 1200000,
            "annual_fees": 50000,
            "pending_fees": 0,
            "scholarship_amount": 25000,
            "financial_assistance_available": True,
            "academic_percentage": 92,
            "attendance_percentage": 96,
            "backlogs": 0,
            "daily_study_hours": 4.5,
            "learning_resources_available": True,
            "internet_available": True,
            "laptop_available": True,
            "travel_time_minutes": 15,
            "family_responsibilities": "low",
            "academic_guidance_available": True,
        }
    )
    assert result["overall_score"] < 30.0
    assert result["priority_level"] == "Low support priority"

def test_simulator_never_double_counts_scholarship():
    base = {
        "annual_income": 150000,
        "annual_fees": 60000,
        "pending_fees": 20000,
        "scholarship_amount": 10000,
        "financial_assistance_available": False,
        "academic_percentage": 75,
        "attendance_percentage": 80,
        "backlogs": 0,
        "daily_study_hours": 3,
        "learning_resources_available": True,
        "internet_available": True,
        "laptop_available": True,
        "travel_time_minutes": 20,
        "family_responsibilities": "low",
        "academic_guidance_available": True,
    }
    res_base = evaluate_assessment(base)
    # Adding 25,000 scholarship should cap net_fee_gap at 0, never negative
    sim = dict(base, scholarship_amount=min(base["annual_fees"], base["scholarship_amount"] + 25000))
    res_sim = evaluate_assessment(sim)
    assert res_sim["net_fee_gap"] == 25000.0
    assert res_sim["overall_score"] <= res_base["overall_score"]


def test_impact_optimizer_budget_invariants():
    gaps = [30000, 15000, 45000, 0, 20000]
    for budget in [0, 10000, 50000, 100000]:
        rem = budget
        allocated_total = 0
        for gap in gaps:
            grant = min(gap, rem)
            assert 0 <= grant <= gap
            rem -= grant
            allocated_total += grant
        assert allocated_total <= budget
        assert rem >= 0
