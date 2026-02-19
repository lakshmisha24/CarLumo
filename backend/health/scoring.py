"""
Rule-based health score (0-100) and grade (A/B/C/D) for used cars.
Inputs from CarListing + optional manual flags.
"""
from decimal import Decimal
import datetime


def compute_health_score(listing) -> dict:
    """
    Returns dict: score (0-100), grade (A/B/C/D), factors (dict of component scores/reasons).
    """
    factors: dict[str, float | int | str] = {}
    current_year = datetime.date.today().year
    age_years = current_year - listing.year
    mileage = listing.mileage_km
    # Normalize: assume 15k km/year is average; 10 years / 150k km as rough upper bound
    age_score = max(0, 100 - age_years * 8)
    mileage_score = max(0, 100 - (mileage // 15000) * 10)
    factors['age'] = round(age_score, 1)
    factors['mileage'] = round(mileage_score, 1)

    ownership_score = max(0, 100 - (listing.number_of_owners - 1) * 25)
    factors['ownership'] = round(ownership_score, 1)

    doc_score = 100 if listing.document_verified else 50
    factors['document_verified'] = doc_score

    accident_score = 0 if listing.accident_history else 100
    factors['no_accident'] = accident_score

    service_score = 100 if listing.service_history else 40
    factors['service_history'] = service_score

    odometer_score = 100 if listing.odometer_verified else 60
    factors['odometer_verified'] = odometer_score

    structure_score = 0 if listing.structural_damage else 100
    factors['no_structural_damage'] = structure_score

    weights = {
        'age': 0.15,
        'mileage': 0.15,
        'ownership': 0.10,
        'document_verified': 0.15,
        'no_accident': 0.15,
        'service_history': 0.10,
        'odometer_verified': 0.10,
        'no_structural_damage': 0.10,
    }
    total = sum(float(factors[k]) * weights[k] for k in weights if k in factors)
    score = min(100, max(0, int(round(total))))

    if score >= 80:
        grade = 'A'
    elif score >= 60:
        grade = 'B'
    elif score >= 40:
        grade = 'C'
    else:
        grade = 'D'
    factors['grade'] = grade
    return {'score': score, 'grade': grade, 'factors': factors}
