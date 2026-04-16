from decimal import Decimal, InvalidOperation
from flask import Blueprint, request, jsonify
from marshmallow import ValidationError

from extensions import db
from models.staff import StaffMember
from schemas.staff import CreateStaffSchema, StaffMemberSchema

staff_bp = Blueprint("staff", __name__, url_prefix="/api/staff")

create_schema = CreateStaffSchema()
member_schema = StaffMemberSchema()
members_schema = StaffMemberSchema(many=True)


def _to_decimal(val):
    """Convert a string/number to Decimal, or return None."""
    if val is None:
        return None
    try:
        return Decimal(str(val))
    except (InvalidOperation, ValueError):
        return None


# camelCase → snake_case mapping for all fields
FIELD_MAP = {
    "employeeType": "employee_type",
    "firstName": "first_name",
    "middleName": "middle_name",
    "lastName": "last_name",
    "email": "email",
    "phone": "phone",
    "gender": "gender",
    "birthdate": "birthdate",
    "ssnLast4": "ssn_last4",
    "addressStreet": "address_street",
    "addressCity": "address_city",
    "addressState": "address_state",
    "addressZip": "address_zip",
    "addressCountry": "address_country",
    "status": "status",
    "hireDate": "hire_date",
    "startDate": "start_date",
    "jobTitle": "job_title",
    "reportingManager": "reporting_manager",
    "payRate": "pay_rate",
    "backgroundScreenCompany": "background_screen_company",
    "drugScreenCompany": "drug_screen_company",
    "clientName": "client_name",
    "clientAddress": "client_address",
    "maxHoursPerWeek": "max_hours_per_week",
    "offerLetterDueDate": "offer_letter_due_date",
    "annualPay": "annual_pay",
    "kpiBonus": "kpi_bonus",
    "airfareCharges": "airfare_charges",
    "airfareChargesDeductionDate": "airfare_charges_deduction_date",
    "employeeAdvanceAmount": "employee_advance_amount",
    "employeeAdvanceInstallments": "employee_advance_installments",
    "employeeAdvanceInstallmentAmount": "employee_advance_installment_amount",
    "employeeAdvancePayDates": "employee_advance_pay_dates",
    "greenCardAmount": "green_card_amount",
    "greenCardInstallments": "green_card_installments",
    "greenCardInstallmentAmount": "green_card_installment_amount",
    "greenCardPayDates": "green_card_pay_dates",
    "h1bProcessingFeeAmount": "h1b_processing_fee_amount",
    "h1bProcessingFeePayDate": "h1b_processing_fee_pay_date",
    "h4FeeAmount": "h4_fee_amount",
    "h4PayDate": "h4_pay_date",
    "i140Amount": "i140_amount",
    "i140UscIsFee": "i140_uscis_fee",
    "i140TotalAmount": "i140_total_amount",
    "i140Installments": "i140_installments",
    "i140PayDates": "i140_pay_dates",
    "i140InstallmentAmount": "i140_installment_amount",
    "recoveryExcessHoursAmount": "recovery_excess_hours_amount",
    "recoveryExcessHoursPayDates": "recovery_excess_hours_pay_dates",
    "vehicleRentalType": "vehicle_rental_type",
    "vehicleRentalAmount": "vehicle_rental_amount",
    "vehicleRentalPayDate": "vehicle_rental_pay_date",
    "monthlyStipendAmount": "monthly_stipend_amount",
    "nationalHolidays": "national_holidays",
    "pto": "pto",
    "projectIncentive": "project_incentive",
    "exportedToPayroll": "exported_to_payroll",
    "additionalPayPerDiem": "additional_pay_per_diem",
    "shift1PayRate": "shift_1_pay_rate",
    "shift2PayRate": "shift_2_pay_rate",
    "shift3PayRate": "shift_3_pay_rate",
    "countyOfResidence": "county_of_residence",
    "ethnicity": "ethnicity",
    "veteran": "veteran",
    "monthlyPay": "monthly_pay",
    "mileageRate": "mileage_rate",
    "bonus": "bonus",
}

# Fields that store Decimal values
DECIMAL_FIELDS = {
    "payRate", "annualPay", "kpiBonus", "airfareCharges",
    "employeeAdvanceAmount", "employeeAdvanceInstallmentAmount",
    "greenCardAmount", "greenCardInstallmentAmount",
    "h1bProcessingFeeAmount", "h4FeeAmount",
    "i140Amount", "i140UscIsFee", "i140TotalAmount", "i140InstallmentAmount",
    "recoveryExcessHoursAmount", "vehicleRentalAmount",
    "monthlyStipendAmount", "additionalPayPerDiem",
    "shift1PayRate", "shift2PayRate", "shift3PayRate",
    "monthlyPay", "mileageRate", "bonus",
}


@staff_bp.route("", methods=["POST"])
def create_staff():
    """Create a new staff member."""
    try:
        data = create_schema.load(request.get_json())
    except ValidationError as err:
        return jsonify({"errors": err.messages}), 400

    # Check for duplicate email
    if StaffMember.query.filter_by(email=data["email"]).first():
        return jsonify({"errors": {"email": ["A staff member with this email already exists."]}}), 409

    # Build kwargs from validated data using field map
    kwargs = {}
    for camel, snake in FIELD_MAP.items():
        if camel in data and data[camel] is not None:
            val = data[camel]
            if camel in DECIMAL_FIELDS:
                val = _to_decimal(val)
            kwargs[snake] = val

    member = StaffMember(**kwargs)
    db.session.add(member)
    db.session.commit()

    return jsonify({"data": member_schema.dump(member)}), 201


@staff_bp.route("", methods=["GET"])
def list_staff():
    """List staff members with filtering, sorting, search, and pagination."""
    status = request.args.get("status")
    sort = request.args.get("sort", "last_name")
    order = request.args.get("order", "asc")
    search = request.args.get("search", "").strip()
    page = request.args.get("page", 1, type=int)
    limit = request.args.get("limit", 10, type=int)

    query = StaffMember.query

    if status and status != "all":
        query = query.filter(StaffMember.status == status)

    if search:
        pattern = f"%{search}%"
        query = query.filter(
            db.or_(
                StaffMember.first_name.ilike(pattern),
                StaffMember.last_name.ilike(pattern),
                StaffMember.email.ilike(pattern),
                StaffMember.job_title.ilike(pattern),
            )
        )

    sort_column_map = {
        "last_name": StaffMember.last_name,
        "date_added": StaffMember.created_at,
        "hire_date": StaffMember.hire_date,
        "start_date": StaffMember.start_date,
    }
    sort_col = sort_column_map.get(sort, StaffMember.last_name)
    query = query.order_by(sort_col.desc() if order == "desc" else sort_col.asc())

    total = query.count()
    members = query.offset((page - 1) * limit).limit(limit).all()

    return jsonify({
        "data": members_schema.dump(members),
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total,
            "totalPages": max(1, -(-total // limit)),
        },
    })


@staff_bp.route("/<int:staff_id>", methods=["GET"])
def get_staff(staff_id):
    """Get a single staff member by ID."""
    member = StaffMember.query.get_or_404(staff_id)
    return jsonify({"data": member_schema.dump(member)})


@staff_bp.route("/<int:staff_id>", methods=["DELETE"])
def delete_staff(staff_id):
    """Delete a staff member by ID."""
    member = StaffMember.query.get_or_404(staff_id)
    db.session.delete(member)
    db.session.commit()
    return jsonify({"message": "Staff member deleted."}), 200
