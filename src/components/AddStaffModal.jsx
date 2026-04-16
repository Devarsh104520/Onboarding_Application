import React, { useState, useRef, useEffect } from 'react'

const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
  'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
  'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY',
]
const COUNTRIES = ['United States', 'Canada', 'Mexico', 'India', 'China', 'Philippines', 'Other']

const INITIAL = {
  // Basic
  employeeType: 'Employee/W-2 (W-4 & I-9)',
  firstName: '', middleName: '', lastName: '',
  email: '', phone: '', gender: '', birthdate: '', ssnLast4: '',
  preferredName: '',
  // Address
  addressStreet: '', addressApt: '', addressCity: '', addressState: '', addressZip: '', addressCountry: 'United States',
  // Employment
  hireDate: '', startDate: '',
  jobTitle: '', reportingManager: '', payRate: '',
  backgroundScreenCompany: '', drugScreenCompany: '',
  clientName: '', clientAddress: '', maxHoursPerWeek: '',
  offerLetterDueDate: '', annualPay: '', kpiBonus: '',
  // Internal
  airfareCharges: '', airfareChargesDeductionDate: '',
  employeeAdvanceAmount: '', employeeAdvanceInstallments: '', employeeAdvanceInstallmentAmount: '', employeeAdvancePayDates: '',
  greenCardAmount: '', greenCardInstallments: '', greenCardInstallmentAmount: '', greenCardPayDates: '',
  h1bProcessingFeeAmount: '', h1bProcessingFeePayDate: '',
  h4FeeAmount: '', h4PayDate: '',
  i140Amount: '', i140UscIsFee: '', i140TotalAmount: '', i140Installments: '', i140PayDates: '', i140InstallmentAmount: '',
  recoveryExcessHoursAmount: '', recoveryExcessHoursPayDates: '',
  vehicleRentalType: '', vehicleRentalAmount: '', vehicleRentalPayDate: '',
  monthlyStipendAmount: '', nationalHolidays: '', pto: '', projectIncentive: '',
  exportedToPayroll: false,
  additionalPayPerDiem: '', shift1PayRate: '', shift2PayRate: '', shift3PayRate: '',
  // Other
  countyOfResidence: '', ethnicity: '', veteran: 'No',
  monthlyPay: '', mileageRate: '', bonus: '',
}

const EMPLOYEE_TYPES = ['Employee/W-2 (W-4 & I-9)', 'Contractor/1099']
const GENDERS = ['Male', 'Female', 'Non-Binary', 'Prefer Not to Say']
const ETHNICITIES = ['Decline to Disclose', 'Hispanic or Latino', 'White', 'Black or African American', 'Asian', 'Native American', 'Pacific Islander', 'Two or More Races', 'Other']

const STEPS = [
  { number: 1, label: 'Basic Info & Address' },
  { number: 2, label: 'Employment Details' },
  { number: 3, label: 'Internal Fields' },
  { number: 4, label: 'Other Fields' },
]

const STEP1_FIELDS = ['firstName','middleName','lastName','email','phone','gender','birthdate','ssnLast4','employeeType','addressStreet','addressApt','addressCity','addressState','addressZip','addressCountry','preferredName']
const STEP2_FIELDS = ['hireDate','startDate','jobTitle','reportingManager','payRate','annualPay','kpiBonus','backgroundScreenCompany','drugScreenCompany','clientName','clientAddress','maxHoursPerWeek','offerLetterDueDate']
const STEP4_FIELDS = ['countyOfResidence','ethnicity','veteran','monthlyPay','mileageRate','bonus']

function stepForField(field) {
  if (STEP1_FIELDS.includes(field)) return 1
  if (STEP2_FIELDS.includes(field)) return 2
  if (STEP4_FIELDS.includes(field)) return 4
  return 3
}

export default function AddStaffModal({ onClose, onCreated }) {
  const [form, setForm] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [step, setStep] = useState(1)
  const formRef = useRef(null)

  // Auto-focus first input on step change
  useEffect(() => {
    const el = formRef.current?.querySelector('input:not([type="checkbox"]), select')
    if (el) el.focus()
  }, [step])

  const set = (field, value) => {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: undefined }))
    setServerError('')
  }

  const validateStep = (stepNum) => {
    const e = {}
    if (stepNum === 1) {
      if (!form.firstName.trim()) e.firstName = 'Required'
      if (!form.lastName.trim()) e.lastName = 'Required'
      if (!form.email.trim()) e.email = 'Required'
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email'
      if (form.ssnLast4 && !/^\d{9}$/.test(form.ssnLast4)) e.ssnLast4 = 'SSN must be 9 digits'
    }
    if (stepNum === 2) {
      if (!form.hireDate) e.hireDate = 'Required'
      if (!form.startDate) e.startDate = 'Required'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateAll = () => {
    const e = {}
    if (!form.firstName.trim()) e.firstName = 'Required'
    if (!form.lastName.trim()) e.lastName = 'Required'
    if (!form.email.trim()) e.email = 'Required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email'
    if (form.ssnLast4 && !/^\d{9}$/.test(form.ssnLast4)) e.ssnLast4 = 'SSN must be 9 digits'
    if (!form.hireDate) e.hireDate = 'Required'
    if (!form.startDate) e.startDate = 'Required'
    setErrors(e)
    if (Object.keys(e).length > 0) {
      const errorSteps = Object.keys(e).map(stepForField)
      setStep(Math.min(...errorSteps))
      return false
    }
    return true
  }

  const handleNext = () => {
    if (validateStep(step)) setStep(s => Math.min(s + 1, 4))
  }

  const handleBack = () => setStep(s => Math.max(s - 1, 1))

  const handleFormSubmit = (e) => {
    e.preventDefault()
    if (step < 4) {
      handleNext()
    } else {
      handleSubmit()
    }
  }

  const handleSubmit = async () => {
    if (!validateAll()) return
    setSubmitting(true)

    const body = {}
    for (const [k, v] of Object.entries(form)) {
      if (typeof v === 'string' && v.trim() === '') continue
      body[k] = v
    }

    try {
      const res = await fetch('/api/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) {
        if (json.errors) {
          const mapped = {}
          Object.entries(json.errors).forEach(([k, msgs]) => { mapped[k] = Array.isArray(msgs) ? msgs[0] : msgs })
          setErrors(mapped)
          const errorSteps = Object.keys(mapped).map(stepForField)
          setStep(Math.min(...errorSteps))
        } else {
          setServerError('Something went wrong.')
        }
        return
      }
      onCreated(json.data)
      onClose()
    } catch {
      setServerError('Cannot reach the server. Is the backend running?')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content modal-large" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add Staff Member</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <StepIndicator steps={STEPS} currentStep={step} />

        {serverError && <div className="modal-server-error">{serverError}</div>}

        <form ref={formRef} onSubmit={handleFormSubmit} className="modal-form modal-form-scroll">
          <div className="wizard-page">
            {step === 1 && <StepBasicInfo form={form} errors={errors} set={set} />}
            {step === 2 && <StepEmployment form={form} errors={errors} set={set} />}
            {step === 3 && <StepInternal form={form} errors={errors} set={set} />}
            {step === 4 && <StepOther form={form} errors={errors} set={set} />}
          </div>

          <div className="wizard-actions">
            {step > 1 && (
              <button type="button" className="btn-cancel" onClick={handleBack}>Back</button>
            )}
            <div className="wizard-actions-spacer" />
            {step < 4 ? (
              <button type="button" className="btn-submit" onClick={handleNext}>Next</button>
            ) : (
              <button type="submit" className="btn-submit" disabled={submitting}>
                {submitting ? 'Adding...' : 'Add Staff Member'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   STEP CONTENT COMPONENTS
   ═══════════════════════════════════════════════════════ */

function StepBasicInfo({ form, errors, set }) {
  return (
    <>
      <div className="form-row">
        <Field label="Employee Type" error={errors.employeeType}>
          <select value={form.employeeType} onChange={e => set('employeeType', e.target.value)}>
            {EMPLOYEE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
      </div>
      <div className="form-row form-row-3">
        <Field label="First Name *" error={errors.firstName}>
          <input type="text" placeholder="First" value={form.firstName} onChange={e => set('firstName', e.target.value)} />
        </Field>
        <Field label="Middle Name" error={errors.middleName}>
          <input type="text" placeholder="Middle" value={form.middleName} onChange={e => set('middleName', e.target.value)} />
        </Field>
        <Field label="Last Name *" error={errors.lastName}>
          <input type="text" placeholder="Last" value={form.lastName} onChange={e => set('lastName', e.target.value)} />
        </Field>
      </div>
      <Field label="Email *" error={errors.email}>
        <input type="email" placeholder="name@cesgroup.com" value={form.email} onChange={e => set('email', e.target.value)} />
      </Field>
      <div className="form-row">
        <Field label="Phone" error={errors.phone}>
          <input type="tel" placeholder="(555) 123-4567" value={form.phone} onChange={e => set('phone', e.target.value)} />
        </Field>
        <Field label="Gender" error={errors.gender}>
          <select value={form.gender} onChange={e => set('gender', e.target.value)}>
            <option value="">Select...</option>
            {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </Field>
      </div>
      <div className="form-row">
        <Field label="Birthdate" error={errors.birthdate}>
          <input type="date" value={form.birthdate} onChange={e => set('birthdate', e.target.value)} />
        </Field>
        <Field label="SSN" error={errors.ssnLast4}>
          <input type="text" placeholder="XXX-XX-XXXX" maxLength={9} value={form.ssnLast4} onChange={e => set('ssnLast4', e.target.value.replace(/\D/g, '').slice(0, 9))} />
        </Field>
      </div>

      <SectionSubhead title="Address" />

      <Field label="Street Address" error={errors.addressStreet}>
        <input type="text" placeholder="123 Main St" value={form.addressStreet} onChange={e => set('addressStreet', e.target.value)} />
      </Field>
      <div className="form-row form-row-3">
        <Field label="City" error={errors.addressCity}>
          <input type="text" placeholder="City" value={form.addressCity} onChange={e => set('addressCity', e.target.value)} />
        </Field>
        <Field label="State" error={errors.addressState}>
          <input type="text" placeholder="TX" value={form.addressState} onChange={e => set('addressState', e.target.value)} />
        </Field>
        <Field label="ZIP" error={errors.addressZip}>
          <input type="text" placeholder="77630" value={form.addressZip} onChange={e => set('addressZip', e.target.value)} />
        </Field>
      </div>
      <Field label="Country" error={errors.addressCountry}>
        <input type="text" value={form.addressCountry} onChange={e => set('addressCountry', e.target.value)} />
      </Field>
    </>
  )
}

function StepEmployment({ form, errors, set }) {
  return (
    <>
      <div className="form-row">
        <Field label="Hire Date *" error={errors.hireDate}>
          <input type="date" value={form.hireDate} onChange={e => set('hireDate', e.target.value)} />
        </Field>
        <Field label="Start Date *" error={errors.startDate}>
          <input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} />
        </Field>
      </div>
      <div className="form-row">
        <Field label="Job Title">
          <input type="text" placeholder="e.g. Engineering Intern" value={form.jobTitle} onChange={e => set('jobTitle', e.target.value)} />
        </Field>
        <Field label="Reporting Manager">
          <input type="text" placeholder="e.g. Claire Phillips" value={form.reportingManager} onChange={e => set('reportingManager', e.target.value)} />
        </Field>
      </div>
      <div className="form-row form-row-3">
        <Field label="Pay Rate ($)">
          <input type="text" placeholder="31.95" value={form.payRate} onChange={e => set('payRate', e.target.value)} />
        </Field>
        <Field label="Annual Pay ($)">
          <input type="text" placeholder="66,456.00" value={form.annualPay} onChange={e => set('annualPay', e.target.value)} />
        </Field>
        <Field label="KPI Bonus ($)">
          <input type="text" placeholder="0.00" value={form.kpiBonus} onChange={e => set('kpiBonus', e.target.value)} />
        </Field>
      </div>
      <div className="form-row">
        <Field label="Background Screen Company">
          <input type="text" placeholder="e.g. Orsus" value={form.backgroundScreenCompany} onChange={e => set('backgroundScreenCompany', e.target.value)} />
        </Field>
        <Field label="Drug Screen Company">
          <input type="text" placeholder="e.g. CHR" value={form.drugScreenCompany} onChange={e => set('drugScreenCompany', e.target.value)} />
        </Field>
      </div>
      <div className="form-row">
        <Field label="Client Name">
          <input type="text" value={form.clientName} onChange={e => set('clientName', e.target.value)} />
        </Field>
        <Field label="Offer Letter Due Date">
          <input type="date" value={form.offerLetterDueDate} onChange={e => set('offerLetterDueDate', e.target.value)} />
        </Field>
      </div>
      <Field label="Client Address">
        <input type="text" value={form.clientAddress} onChange={e => set('clientAddress', e.target.value)} />
      </Field>
      <Field label="Avg / Max Hours Per Week">
        <input type="text" placeholder="e.g. 40" value={form.maxHoursPerWeek} onChange={e => set('maxHoursPerWeek', e.target.value)} />
      </Field>
    </>
  )
}

function StepInternal({ form, errors, set }) {
  return (
    <>
      <div className="wizard-page-subtitle">Hidden from staff member</div>

      <SectionSubhead title="Airfare" />
      <div className="form-row">
        <Field label="Airfare Charges ($)">
          <input type="text" value={form.airfareCharges} onChange={e => set('airfareCharges', e.target.value)} />
        </Field>
        <Field label="Deduction Date">
          <input type="date" value={form.airfareChargesDeductionDate} onChange={e => set('airfareChargesDeductionDate', e.target.value)} />
        </Field>
      </div>

      <SectionSubhead title="Employee Advance" />
      <div className="form-row">
        <Field label="Amount ($)">
          <input type="text" value={form.employeeAdvanceAmount} onChange={e => set('employeeAdvanceAmount', e.target.value)} />
        </Field>
        <Field label="# Installments">
          <input type="number" value={form.employeeAdvanceInstallments} onChange={e => set('employeeAdvanceInstallments', e.target.value)} />
        </Field>
      </div>
      <div className="form-row">
        <Field label="Installment Amount ($)">
          <input type="text" value={form.employeeAdvanceInstallmentAmount} onChange={e => set('employeeAdvanceInstallmentAmount', e.target.value)} />
        </Field>
        <Field label="Pay Dates">
          <input type="text" placeholder="e.g. 1st, 15th" value={form.employeeAdvancePayDates} onChange={e => set('employeeAdvancePayDates', e.target.value)} />
        </Field>
      </div>

      <SectionSubhead title="Green Card Purchase" />
      <div className="form-row">
        <Field label="Amount ($)">
          <input type="text" value={form.greenCardAmount} onChange={e => set('greenCardAmount', e.target.value)} />
        </Field>
        <Field label="# Installments">
          <input type="number" value={form.greenCardInstallments} onChange={e => set('greenCardInstallments', e.target.value)} />
        </Field>
      </div>
      <div className="form-row">
        <Field label="Installment Amount ($)">
          <input type="text" value={form.greenCardInstallmentAmount} onChange={e => set('greenCardInstallmentAmount', e.target.value)} />
        </Field>
        <Field label="Pay Dates">
          <input type="text" value={form.greenCardPayDates} onChange={e => set('greenCardPayDates', e.target.value)} />
        </Field>
      </div>

      <SectionSubhead title="H1B Processing Fee" />
      <div className="form-row">
        <Field label="Amount ($)">
          <input type="text" value={form.h1bProcessingFeeAmount} onChange={e => set('h1bProcessingFeeAmount', e.target.value)} />
        </Field>
        <Field label="Pay Date">
          <input type="date" value={form.h1bProcessingFeePayDate} onChange={e => set('h1bProcessingFeePayDate', e.target.value)} />
        </Field>
      </div>

      <SectionSubhead title="H4 Fee" />
      <div className="form-row">
        <Field label="Amount ($)">
          <input type="text" value={form.h4FeeAmount} onChange={e => set('h4FeeAmount', e.target.value)} />
        </Field>
        <Field label="Pay Date">
          <input type="date" value={form.h4PayDate} onChange={e => set('h4PayDate', e.target.value)} />
        </Field>
      </div>

      <SectionSubhead title="I-140" />
      <div className="form-row form-row-3">
        <Field label="Amount ($)">
          <input type="text" value={form.i140Amount} onChange={e => set('i140Amount', e.target.value)} />
        </Field>
        <Field label="USCIS Fee ($)">
          <input type="text" value={form.i140UscIsFee} onChange={e => set('i140UscIsFee', e.target.value)} />
        </Field>
        <Field label="Total Amount ($)">
          <input type="text" value={form.i140TotalAmount} onChange={e => set('i140TotalAmount', e.target.value)} />
        </Field>
      </div>
      <div className="form-row form-row-3">
        <Field label="# Installments">
          <input type="number" value={form.i140Installments} onChange={e => set('i140Installments', e.target.value)} />
        </Field>
        <Field label="Installment Amount ($)">
          <input type="text" value={form.i140InstallmentAmount} onChange={e => set('i140InstallmentAmount', e.target.value)} />
        </Field>
        <Field label="Pay Dates">
          <input type="text" value={form.i140PayDates} onChange={e => set('i140PayDates', e.target.value)} />
        </Field>
      </div>

      <SectionSubhead title="Recovery of Excess Hours Paid" />
      <div className="form-row">
        <Field label="Amount ($)">
          <input type="text" value={form.recoveryExcessHoursAmount} onChange={e => set('recoveryExcessHoursAmount', e.target.value)} />
        </Field>
        <Field label="Pay Dates">
          <input type="text" value={form.recoveryExcessHoursPayDates} onChange={e => set('recoveryExcessHoursPayDates', e.target.value)} />
        </Field>
      </div>

      <SectionSubhead title="Vehicle Rental" />
      <div className="form-row form-row-3">
        <Field label="Type of Vehicle">
          <input type="text" value={form.vehicleRentalType} onChange={e => set('vehicleRentalType', e.target.value)} />
        </Field>
        <Field label="Amount ($)">
          <input type="text" value={form.vehicleRentalAmount} onChange={e => set('vehicleRentalAmount', e.target.value)} />
        </Field>
        <Field label="Pay Date">
          <input type="date" value={form.vehicleRentalPayDate} onChange={e => set('vehicleRentalPayDate', e.target.value)} />
        </Field>
      </div>

      <SectionSubhead title="Other Internal" />
      <div className="form-row form-row-3">
        <Field label="Monthly Stipend ($)">
          <input type="text" value={form.monthlyStipendAmount} onChange={e => set('monthlyStipendAmount', e.target.value)} />
        </Field>
        <Field label="National Holidays">
          <input type="text" value={form.nationalHolidays} onChange={e => set('nationalHolidays', e.target.value)} />
        </Field>
        <Field label="PTO">
          <input type="text" value={form.pto} onChange={e => set('pto', e.target.value)} />
        </Field>
      </div>
      <div className="form-row">
        <Field label="Project Incentive">
          <input type="text" value={form.projectIncentive} onChange={e => set('projectIncentive', e.target.value)} />
        </Field>
        <Field label="Additional Pay / Per Diem ($)">
          <input type="text" value={form.additionalPayPerDiem} onChange={e => set('additionalPayPerDiem', e.target.value)} />
        </Field>
      </div>
      <div className="form-row form-row-3">
        <Field label="Shift 1 Pay Rate ($)">
          <input type="text" value={form.shift1PayRate} onChange={e => set('shift1PayRate', e.target.value)} />
        </Field>
        <Field label="Shift 2 Pay Rate ($)">
          <input type="text" value={form.shift2PayRate} onChange={e => set('shift2PayRate', e.target.value)} />
        </Field>
        <Field label="Shift 3 Pay Rate ($)">
          <input type="text" value={form.shift3PayRate} onChange={e => set('shift3PayRate', e.target.value)} />
        </Field>
      </div>
      <div className="form-row">
        <Field label="Exported to Payroll">
          <div className="checkbox-wrap">
            <input type="checkbox" checked={form.exportedToPayroll} onChange={e => set('exportedToPayroll', e.target.checked)} />
            <span>{form.exportedToPayroll ? 'Yes' : 'No'}</span>
          </div>
        </Field>
      </div>
    </>
  )
}

function StepOther({ form, errors, set }) {
  return (
    <>
      <div className="wizard-page-subtitle">Completed by staff member</div>
      <div className="form-row">
        <Field label="County of Residence">
          <input type="text" placeholder="e.g. Orange" value={form.countyOfResidence} onChange={e => set('countyOfResidence', e.target.value)} />
        </Field>
        <Field label="Ethnicity (Self-Identified)">
          <select value={form.ethnicity} onChange={e => set('ethnicity', e.target.value)}>
            <option value="">Select...</option>
            {ETHNICITIES.map(et => <option key={et} value={et}>{et}</option>)}
          </select>
        </Field>
      </div>
      <div className="form-row form-row-3">
        <Field label="Veteran">
          <select value={form.veteran} onChange={e => set('veteran', e.target.value)}>
            <option value="No">No</option>
            <option value="Yes">Yes</option>
          </select>
        </Field>
        <Field label="Monthly Pay ($)">
          <input type="text" value={form.monthlyPay} onChange={e => set('monthlyPay', e.target.value)} />
        </Field>
        <Field label="Mileage Rate ($)">
          <input type="text" value={form.mileageRate} onChange={e => set('mileageRate', e.target.value)} />
        </Field>
      </div>
      <Field label="Bonus ($)">
        <input type="text" value={form.bonus} onChange={e => set('bonus', e.target.value)} />
      </Field>
    </>
  )
}

/* ═══════════════════════════════════════════════════════
   HELPER COMPONENTS
   ═══════════════════════════════════════════════════════ */

function StepIndicator({ steps, currentStep }) {
  return (
    <div className="wizard-steps">
      {steps.map((s, i) => {
        const status = s.number < currentStep ? 'completed' : s.number === currentStep ? 'active' : 'upcoming'
        return (
          <React.Fragment key={s.number}>
            {i > 0 && <div className={`wizard-step-line${s.number <= currentStep ? ' filled' : ''}`} />}
            <div className={`wizard-step ${status}`}>
              <div className="wizard-step-circle">
                {status === 'completed' ? (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="3,7 6,10 11,4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : s.number}
              </div>
              <span className="wizard-step-label">{s.label}</span>
            </div>
          </React.Fragment>
        )
      })}
    </div>
  )
}

function SectionSubhead({ title }) {
  return <div className="form-subhead">{title}</div>
}

function Field({ label, error, children }) {
  return (
    <div className={`form-field${error ? ' has-error' : ''}`}>
      <label className="form-label">{label}</label>
      {children}
      {error && <span className="form-error">{error}</span>}
    </div>
  )
}
