# Test Finance - End-to-End Vehicle Finance Application

A modern, production-grade, 100% digital **Vehicle Finance & Loan Servicing Platform** built with **React, Vite, and Tailwind CSS**.

The entire flow is modeled on authentic luxury auto-finance standards (including On-Road Package breakdown, Standard Term Loan vs Agility Balloon Finance with Guaranteed Future Value, e-NACH auto-debit mandates, digital Aadhaar eSign, and Dealer Delivery Orders).

---

## 🚀 Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### 3. Build for Production
```bash
npm run build
```

---

## 🚗 Complete 11-Step Vehicle Finance Journey

1. **Vehicle & Contact Selection**: Select from high-resolution Test Cars with offline SVG graphics, enter applicant contact details, and record communication consent.
2. **Instant Loan Quote & Finance Product**:
   - On-road cost calculation (Ex-showroom, RTO Road Tax, Zero-Dep Insurance, TCS 1%, Fastag & Registration).
   - **Standard Loan** vs **Agility Balloon Finance** with 35% Guaranteed Future Value (GFV) for lower monthly EMIs.
   - Dynamic Margin Down Payment slider & Tenure selector (24 to 84 months).
3. **Customer & Financial Profiling**:
   - Identity, Date of Birth, PAN number.
   - Residential ownership (Owned by Self, Owned by Parents, Rented, Company-provided) and duration at address.
   - Employment category (Salaried, Self-employed, Business owner), company name, designation, official work email, and take-home salary.
   - Primary Bank Details for e-NACH mandate (Bank Name, Account number, IFSC code).
   - Optional Co-Applicant details.
4. **Document Verification Hub**: Upload and verification of PAN, Aadhaar XML/Digilocker, 6 Months Bank Statement, and Salary Slips/Form 16.
5. **Digital Video KYC**: Live simulated video verification session with biometric liveness detection, oval face alignment, and geolocation check within India.
6. **Credit Underwriting & Bureau Review**: Automated CIBIL 795 score evaluation, FOIR debt-burden calculation, and pre-approved limit.
7. **Official Sanction Letter**: Formal Sanction Letter with approved loan terms, interest rate, processing fee, and digital acceptance.
8. **e-NACH Mandate & Digital Agreement**:
   - NPCI e-NACH auto-debit registration for monthly EMI deduction.
   - Detailed Motor Vehicle Loan & Hypothecation Agreement with Aadhaar OTP electronic signature (NSDL/CDSL).
9. **Margin Down Payment**: Online settlement of margin money into Dealership Escrow via Net Banking, UPI, or RTGS.
10. **Loan Disbursement & Delivery Order (DO)**:
    - Official Delivery Order (`DO-TF-2026-00441`) issued to Dealership authorizing vehicle chassis (VIN) release.
    - Loan Account activation (`LN-TF-2026-000123`).
11. **My Loan LMS Portal**: Repayment schedule table, instant online EMI payment, foreclosure calculator, and downloadable No Objection Certificate (NOC).

---

## ⚙️ Developer & Admin Webhook Console

Click the **Gear Icon (⚙️)** on the right side of the "Updates" button in the Top Navbar to open the Webhook Settings Console.

### 📤 Outbound Webhook (Send Data to External Platforms)
- Set your target webhook URL (e.g. `https://your-crm.com/api/v1/webhook` or `http://localhost:8000/webhook`).
- Configure Bearer Token / API Key and custom signature header (`X-Client-Signature`).
- Select which lifecycle events to dispatch:
  - `lead.created`
  - `finance.quote.calculated`
  - `finance.application.created`
  - `finance.document.status`
  - `finance.kyc.completed`
  - `finance.credit.approved`
  - `finance.sanction.accepted`
  - `finance.mandate.registered`
  - `finance.downpayment.completed`
  - `finance.disbursement.completed`
  - `finance.emi.paid`
- Click **"Send Test Webhook Ping"** to verify connectivity with real-time HTTP response and latency tracking.

### 📥 Inbound Webhook (Receive Data from External Platforms)
- Inbound endpoint: `http://localhost:5173/api/webhooks/inbound-receiver`.
- Test incoming events with one-click presets:
  - *Sanction Approval* (`status: "APPROVED"`)
  - *Video KYC Verified* (`kyc_status: "COMPLETED"`)
  - *Down Payment Success* (`payment_status: "SUCCESS"`)
  - *Loan Disbursed* (`disbursement_status: "COMPLETED"`)
- Edit incoming JSON directly in the editor and click **"Receive & Apply Inbound Webhook"** to see the website update its state in real-time.

### 📊 Activity Logs
- Persistent history of all outbound and inbound calls with payload inspection, timestamps, status codes, and latency in milliseconds.
