from datetime import datetime, timezone
from extensions import db


class StaffMember(db.Model):
    __tablename__ = "staff_members"

    id = db.Column(db.Integer, primary_key=True)

    # ── Basic Info ──────────────────────────────────────
    employee_type = db.Column(db.String(50), nullable=False, default="Employee/W-2 (W-4 & I-9)")
    first_name = db.Column(db.String(100), nullable=False)
    middle_name = db.Column(db.String(100), nullable=True)
    last_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False)
    phone = db.Column(db.String(20), nullable=True)
    gender = db.Column(db.String(20), nullable=True)
    birthdate = db.Column(db.Date, nullable=True)
    ssn_last4 = db.Column(db.String(4), nullable=True)

    # ── Address ─────────────────────────────────────────
    address_street = db.Column(db.String(255), nullable=True)
    address_city = db.Column(db.String(100), nullable=True)
    address_state = db.Column(db.String(50), nullable=True)
    address_zip = db.Column(db.String(20), nullable=True)
    address_country = db.Column(db.String(100), nullable=True, default="United States")

    # ── Employment ──────────────────────────────────────
    status = db.Column(db.String(20), nullable=False, default="active")
    hire_date = db.Column(db.Date, nullable=True)
    start_date = db.Column(db.Date, nullable=True)
    last_sign_in = db.Column(db.DateTime, nullable=True)

    # ── Internal Fields (hidden from staff member) ──────
    job_title = db.Column(db.String(150), nullable=True)
    reporting_manager = db.Column(db.String(150), nullable=True)
    pay_rate = db.Column(db.Numeric(10, 2), nullable=True)
    background_screen_company = db.Column(db.String(100), nullable=True)
    drug_screen_company = db.Column(db.String(100), nullable=True)
    client_name = db.Column(db.String(150), nullable=True)
    client_address = db.Column(db.String(255), nullable=True)
    max_hours_per_week = db.Column(db.String(50), nullable=True)
    offer_letter_due_date = db.Column(db.Date, nullable=True)
    annual_pay = db.Column(db.Numeric(12, 2), nullable=True)
    kpi_bonus = db.Column(db.Numeric(10, 2), nullable=True)

    # Airfare
    airfare_charges = db.Column(db.Numeric(10, 2), nullable=True)
    airfare_charges_deduction_date = db.Column(db.Date, nullable=True)

    # Employee Advance
    employee_advance_amount = db.Column(db.Numeric(10, 2), nullable=True)
    employee_advance_installments = db.Column(db.Integer, nullable=True)
    employee_advance_installment_amount = db.Column(db.Numeric(10, 2), nullable=True)
    employee_advance_pay_dates = db.Column(db.String(255), nullable=True)

    # Green Card Purchase
    green_card_amount = db.Column(db.Numeric(10, 2), nullable=True)
    green_card_installments = db.Column(db.Integer, nullable=True)
    green_card_installment_amount = db.Column(db.Numeric(10, 2), nullable=True)
    green_card_pay_dates = db.Column(db.String(255), nullable=True)

    # H1B Processing Fee
    h1b_processing_fee_amount = db.Column(db.Numeric(10, 2), nullable=True)
    h1b_processing_fee_pay_date = db.Column(db.Date, nullable=True)

    # H4 Fee
    h4_fee_amount = db.Column(db.Numeric(10, 2), nullable=True)
    h4_pay_date = db.Column(db.Date, nullable=True)

    # I-140
    i140_amount = db.Column(db.Numeric(10, 2), nullable=True)
    i140_uscis_fee = db.Column(db.Numeric(10, 2), nullable=True)
    i140_total_amount = db.Column(db.Numeric(10, 2), nullable=True)
    i140_installments = db.Column(db.Integer, nullable=True)
    i140_pay_dates = db.Column(db.String(255), nullable=True)
    i140_installment_amount = db.Column(db.Numeric(10, 2), nullable=True)

    # Recovery of Excess Hours
    recovery_excess_hours_amount = db.Column(db.Numeric(10, 2), nullable=True)
    recovery_excess_hours_pay_dates = db.Column(db.String(255), nullable=True)

    # Vehicle Rental
    vehicle_rental_type = db.Column(db.String(100), nullable=True)
    vehicle_rental_amount = db.Column(db.Numeric(10, 2), nullable=True)
    vehicle_rental_pay_date = db.Column(db.Date, nullable=True)

    # Other Internal
    monthly_stipend_amount = db.Column(db.Numeric(10, 2), nullable=True)
    national_holidays = db.Column(db.String(255), nullable=True)
    pto = db.Column(db.String(100), nullable=True)
    project_incentive = db.Column(db.String(255), nullable=True)
    exported_to_payroll = db.Column(db.Boolean, nullable=False, default=False)
    additional_pay_per_diem = db.Column(db.Numeric(10, 2), nullable=True)
    shift_1_pay_rate = db.Column(db.Numeric(10, 2), nullable=True)
    shift_2_pay_rate = db.Column(db.Numeric(10, 2), nullable=True)
    shift_3_pay_rate = db.Column(db.Numeric(10, 2), nullable=True)

    # ── Other Fields (completed by staff member) ────────
    county_of_residence = db.Column(db.String(100), nullable=True)
    ethnicity = db.Column(db.String(100), nullable=True)
    veteran = db.Column(db.String(10), nullable=True, default="No")
    monthly_pay = db.Column(db.Numeric(10, 2), nullable=True)
    mileage_rate = db.Column(db.Numeric(10, 4), nullable=True)
    bonus = db.Column(db.Numeric(10, 2), nullable=True)

    # ── Timestamps ──────────────────────────────────────
    created_at = db.Column(
        db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc)
    )
    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    def __repr__(self):
        return f"<StaffMember {self.first_name} {self.last_name}>"
