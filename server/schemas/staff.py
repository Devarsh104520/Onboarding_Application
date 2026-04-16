from marshmallow import Schema, fields, validate


EMPLOYEE_TYPES = [
    "Employee/W-2 (W-4 & I-9)",
    "Contractor/1099",
]

GENDER_OPTIONS = ["Male", "Female", "Non-Binary", "Prefer Not to Say"]

ETHNICITY_OPTIONS = [
    "Decline to Disclose",
    "Hispanic or Latino",
    "White",
    "Black or African American",
    "Asian",
    "Native American",
    "Pacific Islander",
    "Two or More Races",
    "Other",
]


class CreateStaffSchema(Schema):
    """Validates incoming POST /api/staff request body."""

    # Basic Info
    employeeType = fields.String(
        load_default="Employee/W-2 (W-4 & I-9)",
        validate=validate.OneOf(EMPLOYEE_TYPES),
    )
    firstName = fields.String(required=True, validate=validate.Length(min=1, max=100))
    middleName = fields.String(load_default=None, validate=validate.Length(max=100))
    lastName = fields.String(required=True, validate=validate.Length(min=1, max=100))
    email = fields.Email(required=True)
    phone = fields.String(load_default=None, validate=validate.Length(max=20))
    gender = fields.String(load_default=None, validate=validate.OneOf(GENDER_OPTIONS))
    birthdate = fields.Date(load_default=None, format="%Y-%m-%d")
    ssnLast4 = fields.String(load_default=None, validate=validate.Length(max=9))

    # Address
    addressStreet = fields.String(load_default=None, validate=validate.Length(max=255))
    addressCity = fields.String(load_default=None, validate=validate.Length(max=100))
    addressState = fields.String(load_default=None, validate=validate.Length(max=50))
    addressZip = fields.String(load_default=None, validate=validate.Length(max=20))
    addressCountry = fields.String(load_default="United States")

    # Employment
    status = fields.String(
        load_default="active",
        validate=validate.OneOf(["active", "inactive", "unemployed"]),
    )
    hireDate = fields.Date(required=True, format="%Y-%m-%d")
    startDate = fields.Date(required=True, format="%Y-%m-%d")

    # Internal Fields
    jobTitle = fields.String(load_default=None)
    reportingManager = fields.String(load_default=None)
    payRate = fields.Decimal(load_default=None, as_string=True)
    backgroundScreenCompany = fields.String(load_default=None)
    drugScreenCompany = fields.String(load_default=None)
    clientName = fields.String(load_default=None)
    clientAddress = fields.String(load_default=None)
    maxHoursPerWeek = fields.String(load_default=None)
    offerLetterDueDate = fields.Date(load_default=None, format="%Y-%m-%d")
    annualPay = fields.Decimal(load_default=None, as_string=True)
    kpiBonus = fields.Decimal(load_default=None, as_string=True)

    # Airfare
    airfareCharges = fields.Decimal(load_default=None, as_string=True)
    airfareChargesDeductionDate = fields.Date(load_default=None, format="%Y-%m-%d")

    # Employee Advance
    employeeAdvanceAmount = fields.Decimal(load_default=None, as_string=True)
    employeeAdvanceInstallments = fields.Integer(load_default=None)
    employeeAdvanceInstallmentAmount = fields.Decimal(load_default=None, as_string=True)
    employeeAdvancePayDates = fields.String(load_default=None)

    # Green Card
    greenCardAmount = fields.Decimal(load_default=None, as_string=True)
    greenCardInstallments = fields.Integer(load_default=None)
    greenCardInstallmentAmount = fields.Decimal(load_default=None, as_string=True)
    greenCardPayDates = fields.String(load_default=None)

    # H1B
    h1bProcessingFeeAmount = fields.Decimal(load_default=None, as_string=True)
    h1bProcessingFeePayDate = fields.Date(load_default=None, format="%Y-%m-%d")

    # H4
    h4FeeAmount = fields.Decimal(load_default=None, as_string=True)
    h4PayDate = fields.Date(load_default=None, format="%Y-%m-%d")

    # I-140
    i140Amount = fields.Decimal(load_default=None, as_string=True)
    i140UscIsFee = fields.Decimal(load_default=None, as_string=True)
    i140TotalAmount = fields.Decimal(load_default=None, as_string=True)
    i140Installments = fields.Integer(load_default=None)
    i140PayDates = fields.String(load_default=None)
    i140InstallmentAmount = fields.Decimal(load_default=None, as_string=True)

    # Recovery of Excess Hours
    recoveryExcessHoursAmount = fields.Decimal(load_default=None, as_string=True)
    recoveryExcessHoursPayDates = fields.String(load_default=None)

    # Vehicle Rental
    vehicleRentalType = fields.String(load_default=None)
    vehicleRentalAmount = fields.Decimal(load_default=None, as_string=True)
    vehicleRentalPayDate = fields.Date(load_default=None, format="%Y-%m-%d")

    # Other Internal
    monthlyStipendAmount = fields.Decimal(load_default=None, as_string=True)
    nationalHolidays = fields.String(load_default=None)
    pto = fields.String(load_default=None)
    projectIncentive = fields.String(load_default=None)
    exportedToPayroll = fields.Boolean(load_default=False)
    additionalPayPerDiem = fields.Decimal(load_default=None, as_string=True)
    shift1PayRate = fields.Decimal(load_default=None, as_string=True)
    shift2PayRate = fields.Decimal(load_default=None, as_string=True)
    shift3PayRate = fields.Decimal(load_default=None, as_string=True)

    # Other Fields (staff-completed)
    countyOfResidence = fields.String(load_default=None)
    ethnicity = fields.String(load_default=None, validate=validate.OneOf(ETHNICITY_OPTIONS))
    veteran = fields.String(load_default="No", validate=validate.OneOf(["Yes", "No"]))
    monthlyPay = fields.Decimal(load_default=None, as_string=True)
    mileageRate = fields.Decimal(load_default=None, as_string=True)
    bonus = fields.Decimal(load_default=None, as_string=True)


class StaffMemberSchema(Schema):
    """Serializes a StaffMember model -> JSON response."""

    id = fields.Integer(dump_only=True)

    # Basic Info
    employeeType = fields.String(attribute="employee_type")
    firstName = fields.String(attribute="first_name")
    middleName = fields.String(attribute="middle_name")
    lastName = fields.String(attribute="last_name")
    email = fields.Email()
    phone = fields.String()
    gender = fields.String()
    birthdate = fields.Date(format="%Y-%m-%d")
    ssnLast4 = fields.String(attribute="ssn_last4")

    # Address
    addressStreet = fields.String(attribute="address_street")
    addressCity = fields.String(attribute="address_city")
    addressState = fields.String(attribute="address_state")
    addressZip = fields.String(attribute="address_zip")
    addressCountry = fields.String(attribute="address_country")

    # Employment
    status = fields.String()
    hireDate = fields.Date(attribute="hire_date", format="%Y-%m-%d")
    startDate = fields.Date(attribute="start_date", format="%Y-%m-%d")
    lastSignIn = fields.DateTime(attribute="last_sign_in")

    # Internal Fields
    jobTitle = fields.String(attribute="job_title")
    reportingManager = fields.String(attribute="reporting_manager")
    payRate = fields.Decimal(attribute="pay_rate", as_string=True)
    backgroundScreenCompany = fields.String(attribute="background_screen_company")
    drugScreenCompany = fields.String(attribute="drug_screen_company")
    clientName = fields.String(attribute="client_name")
    clientAddress = fields.String(attribute="client_address")
    maxHoursPerWeek = fields.String(attribute="max_hours_per_week")
    offerLetterDueDate = fields.Date(attribute="offer_letter_due_date", format="%Y-%m-%d")
    annualPay = fields.Decimal(attribute="annual_pay", as_string=True)
    kpiBonus = fields.Decimal(attribute="kpi_bonus", as_string=True)
    airfareCharges = fields.Decimal(attribute="airfare_charges", as_string=True)
    airfareChargesDeductionDate = fields.Date(attribute="airfare_charges_deduction_date", format="%Y-%m-%d")
    employeeAdvanceAmount = fields.Decimal(attribute="employee_advance_amount", as_string=True)
    employeeAdvanceInstallments = fields.Integer(attribute="employee_advance_installments")
    employeeAdvanceInstallmentAmount = fields.Decimal(attribute="employee_advance_installment_amount", as_string=True)
    employeeAdvancePayDates = fields.String(attribute="employee_advance_pay_dates")
    greenCardAmount = fields.Decimal(attribute="green_card_amount", as_string=True)
    greenCardInstallments = fields.Integer(attribute="green_card_installments")
    greenCardInstallmentAmount = fields.Decimal(attribute="green_card_installment_amount", as_string=True)
    greenCardPayDates = fields.String(attribute="green_card_pay_dates")
    h1bProcessingFeeAmount = fields.Decimal(attribute="h1b_processing_fee_amount", as_string=True)
    h1bProcessingFeePayDate = fields.Date(attribute="h1b_processing_fee_pay_date", format="%Y-%m-%d")
    h4FeeAmount = fields.Decimal(attribute="h4_fee_amount", as_string=True)
    h4PayDate = fields.Date(attribute="h4_pay_date", format="%Y-%m-%d")
    i140Amount = fields.Decimal(attribute="i140_amount", as_string=True)
    i140UscIsFee = fields.Decimal(attribute="i140_uscis_fee", as_string=True)
    i140TotalAmount = fields.Decimal(attribute="i140_total_amount", as_string=True)
    i140Installments = fields.Integer(attribute="i140_installments")
    i140PayDates = fields.String(attribute="i140_pay_dates")
    i140InstallmentAmount = fields.Decimal(attribute="i140_installment_amount", as_string=True)
    recoveryExcessHoursAmount = fields.Decimal(attribute="recovery_excess_hours_amount", as_string=True)
    recoveryExcessHoursPayDates = fields.String(attribute="recovery_excess_hours_pay_dates")
    vehicleRentalType = fields.String(attribute="vehicle_rental_type")
    vehicleRentalAmount = fields.Decimal(attribute="vehicle_rental_amount", as_string=True)
    vehicleRentalPayDate = fields.Date(attribute="vehicle_rental_pay_date", format="%Y-%m-%d")
    monthlyStipendAmount = fields.Decimal(attribute="monthly_stipend_amount", as_string=True)
    nationalHolidays = fields.String(attribute="national_holidays")
    pto = fields.String()
    projectIncentive = fields.String(attribute="project_incentive")
    exportedToPayroll = fields.Boolean(attribute="exported_to_payroll")
    additionalPayPerDiem = fields.Decimal(attribute="additional_pay_per_diem", as_string=True)
    shift1PayRate = fields.Decimal(attribute="shift_1_pay_rate", as_string=True)
    shift2PayRate = fields.Decimal(attribute="shift_2_pay_rate", as_string=True)
    shift3PayRate = fields.Decimal(attribute="shift_3_pay_rate", as_string=True)

    # Other Fields
    countyOfResidence = fields.String(attribute="county_of_residence")
    ethnicity = fields.String()
    veteran = fields.String()
    monthlyPay = fields.Decimal(attribute="monthly_pay", as_string=True)
    mileageRate = fields.Decimal(attribute="mileage_rate", as_string=True)
    bonus = fields.Decimal(as_string=True)

    # Timestamps
    createdAt = fields.DateTime(attribute="created_at")
    updatedAt = fields.DateTime(attribute="updated_at")
